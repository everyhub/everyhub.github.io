import { tools } from './tool-specs.mjs';
import { won } from './display.mjs';

const form = document.querySelector('#tool-form');
const tool = tools[form.dataset.tool];
const rows = new Map([...document.querySelectorAll('[data-result]')].map((cell) => [cell.dataset.result, cell]));
const periods = document.querySelector('#tool-periods');
const status = document.querySelector('#tool-status');
const error = document.querySelector('#tool-error');

function clearError() {
  error.hidden = true;
  error.textContent = '';
}

form.addEventListener('invalid', (event) => {
  event.preventDefault();
  const field = event.target;
  if (field !== form.querySelector(':invalid')) return;
  error.textContent = `${field.labels[0].textContent.trim()}: ${field.validationMessage}`;
  error.hidden = false;
  field.focus();
}, true);
form.addEventListener('input', clearError);
form.addEventListener('reset', clearError);

form.addEventListener('submit', (event) => {
  event.preventDefault();
  clearError();
  const values = Object.fromEntries(tool.fields.map(({ key, options }) => {
    const field = form.elements.namedItem(`field-${key}`);
    return [key, options ? options.find(([option]) => String(option) === field.value)[0] : field.valueAsNumber];
  }));
  const result = tool.calculate(values);
  for (const { key, format } of tool.outputs) {
    rows.get(key).textContent = result[key] === undefined ? (tool.unavailable?.[values.year] ?? '표시 대상 아님') : format(result[key]);
  }
  if (periods) periods.replaceChildren(...result[tool.iterate].map((amount, i) => {
    const item = document.createElement('li');
    item.textContent = `${i + 1}개월째 ${won(amount)}`;
    return item;
  }));
  status.textContent = result.note ?? `계산 결과: ${[...rows.values()].at(-1).textContent}`;
});
