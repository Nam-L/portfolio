// 'Level design' → 'level-design', for links like /projects/#level-design
export const slug = text => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
