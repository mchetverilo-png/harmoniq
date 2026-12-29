import type { Category } from '../../api/articles';
import Icon from '../Icon/Icon';
import css from './Filter.module.css';

interface FilterProps {
  value: Category;
  onChange: (value: Category) => void;
}

const options: { value: Category; text: string }[] = [
  { value: 'general', text: 'All' },
  { value: 'popular', text: 'Popular' },
];

export default function Filter({ value, onChange }: FilterProps) {
  return (
    <label className={css.filter}>
      <span className="visually-hidden">Show articles</span>
      <select
        className={css.select}
        value={value}
        onChange={({ target }) => onChange(target.value as Category)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.text}
          </option>
        ))}
      </select>
      <Icon name="chevronDown" size={20} strokeWidth={1.5} />
    </label>
  );
}
