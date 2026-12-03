// Original editable SVG silhouettes for both armies.
const shapes={
p:'<circle cx="32" cy="17" r="8"/><path d="M25 25h14l-2 8 6 13H21l6-13z"/><path d="M19 46h26l4 8H15z"/>',
n:'<path d="M18 45c2-9 10-15 17-22l-5-3-7 6-10-3 6-10 12-6 10 5 7 11 2 22z"/><path d="m31 7 3 10m-15-3 10 3" fill="none"/><circle cx="29" cy="17" r="1.8" fill="#141522"/><path d="M15 45h35l4 9H11z"/>',
b:'<path d="M32 6c-5 8-15 14-15 23 0 7 5 11 10 12l-3 6h16l-3-6c6-1 10-5 10-12C47 20 38 14 32 6z"/><path d="m28 18 10 12" fill="none" stroke-width="3"/><path d="M18 47h28l4 7H14z"/><circle cx="32" cy="6" r="3"/>',
r:'<path d="M15 9h8v8h5V9h8v8h5V9h8v15l-5 5-2 16H22l-2-16-5-5z"/><path d="M18 25h28M22 45h20" fill="none"/><path d="M15 46h34l4 8H11z"/>',
q:'<circle cx="12" cy="12" r="3.5"/><circle cx="25" cy="8" r="3.5"/><circle cx="39" cy="8" r="3.5"/><circle cx="52" cy="12" r="3.5"/><path d="m12 16 8 22h24l8-22-12 11-2-15-6 16-6-16-2 15z"/><path d="m22 38-3 9h26l-3-9z"/><path d="M15 47h34l4 7H11z"/><path d="M24 43h16" fill="none"/>',
k:'<path d="M29 5h6v7h7v6h-7v7h-6v-7h-7v-6h7z"/><path d="M32 25c-8-10-21-5-18 6l9 15h18l9-15c3-11-10-16-18-6z"/><path d="M22 41h20M32 25v15" fill="none"/><path d="M17 46h30l5 8H12z"/>'
};
export function pieceSVG(piece){const white=piece===piece.toUpperCase(),kind=piece.toLowerCase(),body=white?'#fff5dc':'#393953',line=white?'#685039':'#141522',shine=white?'#e1b45e':'#8c91b4';if(!shapes[kind])return '';return '<svg class="piece-vector" viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="57" rx="23" ry="3" fill="#141522" opacity=".23"/><g fill="'+body+'" stroke="'+line+'" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">'+shapes[kind]+'</g><path d="M17 53h30" fill="none" stroke="'+shine+'" stroke-width="2.8" stroke-linecap="round"/><path d="M23 50h18" stroke="'+shine+'" opacity=".65" stroke-width="1.2" stroke-linecap="round"/></svg>'}
