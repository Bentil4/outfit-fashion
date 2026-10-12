// Spartan hlm-* custom elements must never upgrade in jsdom: each upgrade leaks memory.
const originalDefine = customElements.define.bind(customElements);

customElements.define = (
  name: string,
  ...rest: [CustomElementConstructor, ElementDefinitionOptions?]
) => {
  if (!name.startsWith('hlm-')) {
    originalDefine(name, ...rest);
  }
};
