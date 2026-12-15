import { createRoot } from 'react-dom/client';
import EmiCalculator from './components/EmiCalculator/EmiCalculator.jsx';
import styles from './components/EmiCalculator/EmiCalculator.css?inline';

/**
 * <emi-calculator amount="500000" rate="10" tenure="5" tenure-unit="years"></emi-calculator>
 *
 * A standard custom element around the React component, so it can be dropped
 * into any page (plain HTML, a CMS, another framework). It renders into a
 * shadow root: the host page's CSS can't break it and its CSS can't leak out.
 * All attributes are optional starting values.
 */
class EmiCalculatorElement extends HTMLElement {
  static observedAttributes = ['amount', 'rate', 'tenure', 'tenure-unit'];

  #root = null;

  connectedCallback() {
    if (!this.#root) {
      const shadow = this.shadowRoot ?? this.attachShadow({ mode: 'open' });
      const style = document.createElement('style');
      style.textContent = styles;
      const mount = document.createElement('div');
      shadow.replaceChildren(style, mount);
      this.#root = createRoot(mount);
    }
    this.#render();
  }

  attributeChangedCallback() {
    if (this.#root) this.#render();
  }

  disconnectedCallback() {
    const root = this.#root;
    this.#root = null;
    // Unmount after the current task so React is never torn down mid-render.
    queueMicrotask(() => root?.unmount());
  }

  #render() {
    const props = {
      defaultAmount: numberAttribute(this, 'amount'),
      defaultRate: numberAttribute(this, 'rate'),
      defaultTenure: numberAttribute(this, 'tenure'),
      defaultTenureUnit: this.getAttribute('tenure-unit') === 'months' ? 'months' : 'years',
    };
    // Attributes are starting values, so a change re-mounts the form with the new ones.
    this.#root.render(<EmiCalculator key={JSON.stringify(props)} {...props} />);
  }
}

function numberAttribute(element, name) {
  const raw = element.getAttribute(name);
  if (raw === null || raw.trim() === '') return undefined;
  const value = Number(raw);
  return Number.isFinite(value) ? value : undefined;
}

if (!customElements.get('emi-calculator')) {
  customElements.define('emi-calculator', EmiCalculatorElement);
}
