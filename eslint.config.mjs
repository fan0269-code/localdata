import nextVitals from 'eslint-config-next/core-web-vitals';

const config = [
  ...nextVitals,
  { rules: { '@next/next/no-img-element': 'error' } },
];

export default config;
