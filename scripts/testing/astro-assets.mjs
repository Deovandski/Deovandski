// For the tests only: what 'astro:assets' gives the site, without making a single picture. See site-modules.mjs.
import { createComponent, render, spreadAttributes } from 'astro/compiler-runtime';

export const getImage = async ({ src, width, height }) => {
  const w = width ?? src.width;
  const h = height ?? Math.round((src.height * w) / src.width);
  return { src: src.src ?? src, srcSet: { attribute: '' }, attributes: { width: w, height: h } };
};

const ASTROS_OWN = ['format', 'quality', 'widths', 'densities', 'layout', 'formats', 'inferSize', 'priority'];
export const Image = createComponent((_, { src, alt, width, height, ...rest }) => {
  for (const name of ASTROS_OWN) delete rest[name];
  const size = { width: width ?? src.width, height: height ?? src.height };
  return render`<img${spreadAttributes({ src: src.src ?? src, alt, ...size, ...rest })}>`;
});
export const Picture = Image;
