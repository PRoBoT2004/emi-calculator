import EmiCalculator from './components/EmiCalculator';

export default function App() {
  return (
    <div className="page">
      <main>
        <EmiCalculator />
      </main>
      <footer className="page-footer">
        <span>Built by Krishna Mehta</span>
        <a href="https://github.com/PRoBoT2004/emi-calculator">Source on GitHub</a>
        <a href="/embed.html">Use it as a web component</a>
      </footer>
    </div>
  );
}
