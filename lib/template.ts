import Handlebars from 'handlebars';

let registered = false;

export function renderTemplate(tpl: string, ctx: any) {
  if (!registered) {
    Handlebars.registerHelper('now', () => new Date().toISOString());
    Handlebars.registerHelper('json', (v: any) => JSON.stringify(v));
    registered = true;
  }
  const compiled = Handlebars.compile(tpl, { noEscape: true });
  return compiled(ctx);
}
