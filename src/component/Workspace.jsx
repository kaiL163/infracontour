import { Children, cloneElement } from 'react';

export const Chip = ({ tone = '', children }) => <span className={'chip ' + tone}>{children}</span>;

export const Heading = ({ title, subtitle, children }) => (
  <header className="bar">
    <div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>
    <div className="actions">{children}</div>
  </header>
);

export const Table = ({ headings, children }) => (
  <div className="scroll">
    <table className={headings.every(label => typeof label === 'string') ? 'records' : ''}>
      <thead><tr>{headings.map((label, index) => <th key={index}>{label}</th>)}</tr></thead>
      <tbody>
        {Children.map(children, row => cloneElement(row, {}, Children.map(row.props.children, (cell, index) =>
          cloneElement(cell, { 'data-label': typeof headings[index] === 'string' ? headings[index] : undefined })
        )))}
      </tbody>
    </table>
  </div>
);

export const Filter = ({ title, options, value, onChange }) => (
  <select value={value} aria-label={title} onChange={event => onChange(event.target.value)}>
    <option value="">{title}</option>
    {options.map(item => <option key={item}>{item}</option>)}
  </select>
);
