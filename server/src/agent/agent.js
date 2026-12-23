// The tool-calling loop: ask the model, run the tools it wants, repeat.
import { MODEL, MAX_ROUNDS } from '../config.js';
import { DONT_KNOW, systemPrompt } from './prompt.js';
import { toolDefinitions, executeTool } from './tools.js';

async function callModel(llm, params) {
  try {
    return await llm(params);
  } catch (error) {
    // models sometimes write a malformed tool call; one retry usually fixes it
    if (error.message?.includes('tool_use_failed')) return llm(params);
    throw error;
  }
}

export async function runAgent({ message, employeeId, llm, searchFn }) {
  // another employee's leave is refused here, before the model is involved
  const ids = message.match(/\bE\d{3}\b/gi) ?? [];
  if (/leave|balance/i.test(message) && ids.some((id) => id.toUpperCase() !== employeeId)) {
    return { answer: 'You can only view your own leave balance.', toolCalls: [], sources: [] };
  }

  const messages = [
    { role: 'system', content: systemPrompt(employeeId) },
    { role: 'user', content: message },
  ];
  const context = { employeeId, searchFn, sources: [] };
  const toolCalls = [];

  for (let round = 1; round <= MAX_ROUNDS; round++) {
    const response = await callModel(llm, {
      model: MODEL,
      messages,
      tools: toolDefinitions,
      // on the last round, force a text answer
      tool_choice: round === MAX_ROUNDS ? 'none' : 'auto',
      temperature: 0.2,
    });
    const reply = response.choices[0].message;

    if (!reply.tool_calls?.length) return finish(reply.content, toolCalls, context.sources);

    messages.push({ role: 'assistant', content: reply.content ?? '', tool_calls: reply.tool_calls });
    for (const call of reply.tool_calls) {
      let args = {};
      let result;
      try {
        args = JSON.parse(call.function.arguments || '{}');
        result = await executeTool(call.function.name, args, context);
      } catch (error) {
        console.error('Tool failed:', error.message);
        result = { error: 'The tool failed.' }; // let the model recover
      }
      toolCalls.push({ name: call.function.name, args, error: result.error });
      messages.push({ role: 'tool', tool_call_id: call.id, content: JSON.stringify(result) });
    }
  }
  return finish('', toolCalls, context.sources);
}

function finish(content, toolCalls, sources) {
  // gpt-oss may write citations as 【1】: normalise, then drop made-up numbers
  // a refused balance request should give the real reason, not "I don't know"
  const refusal = toolCalls.find((c) => c.name === 'get_leave_balance' && c.error)?.error;
  let text = content || DONT_KNOW;
  if (refusal && text.startsWith(DONT_KNOW)) text = refusal;
  const answer = text
    .replace(/\*\*/g, '') // the UI shows plain text
    .replace(/【(\d+)[^】]*】/g, '[$1]')
    .replace(/\s*[\[【][^\]】]*get_leave_balance[^\]】]*[\]】]/g, '') // a tool is not a source
    .replace(/\[(\d+)\]/g, (match, n) => (sources[n - 1] ? match : ''));
  return {
    answer,
    toolCalls,
    sources: sources.map((s) => ({ ...s, cited: answer.includes(`[${s.number}]`) })),
  };
}
