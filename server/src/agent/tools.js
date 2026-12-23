import fs from 'node:fs';
import { retrieve } from '../rag/retriever.js';

const employees = JSON.parse(fs.readFileSync(new URL('../../data/employees.json', import.meta.url)));

// What the model is told about each tool (JSON Schema).
const tool = (name, description, property, hint) => ({
  type: 'function',
  function: {
    name, description,
    parameters: { type: 'object', properties: { [property]: { type: 'string', description: hint } }, required: [property] },
  },
});

export const toolDefinitions = [
  tool('search_policies', 'Search the company HR policy documents.', 'query', 'What to search for'),
  tool('get_leave_balance', "Get the signed-in employee's remaining leave days.", 'employee_id', 'For example E001'),
];

// Security check lives in code, not in the prompt: only your own balance.
export function getLeaveBalance(requestedId, signedInId) {
  if (!signedInId) return { error: 'No employee is signed in.' };
  if (requestedId !== signedInId) return { error: "You can only view your own leave balance." };
  if (!Object.hasOwn(employees, signedInId)) return { error: `Employee ${signedInId} not found.` };
  return { employee_id: signedInId, ...employees[signedInId] };
}

// context.sources collects every passage seen, so citation numbers stay stable.
export async function executeTool(name, args, context) {
  if (name === 'get_leave_balance') return getLeaveBalance(args.employee_id, context.employeeId);
  if (name === 'search_policies') {
    const chunks = await (context.searchFn ?? retrieve)(args.query);
    return chunks.map((chunk) => {
      let known = context.sources.find((s) => s.id === chunk.id);
      if (!known) {
        known = { ...chunk, number: context.sources.length + 1 };
        context.sources.push(known);
      }
      return { number: known.number, source: known.source, text: known.text };
    });
  }
  return { error: `Unknown tool: ${name}` };
}
