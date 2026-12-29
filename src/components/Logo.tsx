import { BIN_PATH, LEAF_PATH, WORD_PATH } from '@/brand-paths';

/** Horizontal logo. The artwork comes straight from the brand guidelines. */
export function Logo() {
  return (
    <svg className="logo" viewBox="0 0 1155.5 200" aria-hidden="true">
      <path className="l-bin" d={BIN_PATH} />
      <path className="l-leaf" fillRule="evenodd" d={LEAF_PATH} />
      <path className="l-word" fillRule="evenodd" d={WORD_PATH} />
    </svg>
  );
}
