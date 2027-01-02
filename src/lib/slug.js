// 'Level design' → 'level-design', for the role-specific main menus like /level-design/
export const slug = text => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
