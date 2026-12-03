const paths={
 ticket:'M5 4h14v5a3 3 0 0 0 0 6v5H5v-5a3 3 0 0 0 0-6z M14 6v2m0 3v2m0 3v2',
 map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16m6-14v16',
 recipe:'M6 13a4 4 0 0 1-1-8 4 4 0 0 1 7-1 4 4 0 0 1 7 1 4 4 0 0 1-1 8v6H6z M6 16h12',
 room:'M3 10l9-7 9 7 M5 9v11h14V9 M10 20v-7h4v7',
 material:'M4 7l8-4 8 4v10l-8 4-8-4z M4 7l8 5 8-5 M12 12v9',
 plans:'M4 20V9m6 11V5m6 15V11m5 9H2 M3 6l6-4 7 5 5-4',
 book:'M3 4h6q3 0 3 3v14q0-3-4-3H3z M21 4h-6q-3 0-3 3v14q0-3 4-3h5z',
 image:'M3 4h18v16H3z M4 17l5-6 4 4 3-3 5 5 M16 8h.01',
 mail:'M3 5h18v14H3z M3 6l9 7 9-7',
 user:'M15.5 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0 M5 20v-2a7 7 0 0 1 14 0v2',
 exit:'M10 4H4v16h6 M9 12h12m-4-4 4 4-4 4', add:'M12 4v16 M4 12h16',
 flow:'M4 3h6v5H4z M14 16h6v5h-6z M4 16h6v5H4z M7 8v8m0-4h10v4',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 6v6l4 2',
 coin:'M20 11a8 8 0 1 1-16 0 8 8 0 1 1 16 0 M12 6l1.5 3 3 1-2.5 2.2.5 3.3-2.5-1.5-2.5 1.5.5-3.3L7.5 10l3-1z',
 build:'M3 20h18 M5 20V9l7-5 7 5v11 M9 13h6m-3-3v6',
 counter:'M3 10h18l-2-6H5z M4 10v9h16v-9 M8 10v3m4-3v3m4-3v3',
 serve:'M2 17h20 M4 15a8 8 0 0 1 16 0 M12 4v3 M6 20h12',
 repeat:'M4 10a7 7 0 0 1 12-6l3 3 M19 3v4h-4 M20 14a7 7 0 0 1-12 6l-3-3 M5 21v-4h4',
 arrow:'M3 12h17m-6-6 6 6-6 6', download:'M12 3v12m-5-5 5 5 5-5 M4 16v5h16v-5',
 edit:'M4 20l4-1 12-12-3-3L5 16z M14 7l3 3', check:'M4 12l5 5L20 6',
 close:'M5 5l14 14M19 5 5 19', search:'M15.5 10a5.5 5.5 0 1 1-11 0 5.5 5.5 0 1 1 11 0 M14 14l6 6',
 link:'M10 14l4-4 M8 15l-1 1a3 3 0 0 1-4-4l4-4a3 3 0 0 1 5 0 M16 9l1-1a3 3 0 1 0-4-4l-4 4',
 table:'M3 4h18v16H3z M3 9h18 M3 14h18 M9 9v11', review:'M5 5h14v16H5z M9 3h6v4H9z M8 13l3 3 5-6'
};
export const tableIcon=id=>({rooms:'room',materials:'material',recipes:'recipe'}[id]||'table');
export function icon(kind){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
 svg.setAttribute('class','ui-icon');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
 path.setAttribute('d',paths[kind]||paths.table);svg.append(path);return svg;
}
export function mark(element,kind){if(!element.querySelector(':scope > .ui-icon'))element.prepend(icon(kind));return element;}
