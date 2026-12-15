import styles from "./speaker.module.css";
export function SpeakerPicture({mode}:{mode:string}){
  return <div className={styles.art} data-mode={mode}>
<svg className={styles.scene} viewBox="0 0 260 202" aria-hidden="true">
<defs>
<g id="speaker-unit" stroke="#1b4147" strokeWidth="4" strokeLinejoin="round">
<path d="M-55 0v10a55 55 0 0 0 110 0V0" fill="#afcaca"/>
<circle r="55" fill="#fffdf7"/><circle cy="-11" r="33" fill="#d6ebe7" stroke="none"/>
<g fill="#30585e" stroke="none">
<circle cx="-9" cy="-31" r="3"/><circle cx="9" cy="-31" r="3"/>
<circle cx="-18" cy="-21" r="3"/><circle cy="-21" r="3"/><circle cx="18" cy="-21" r="3"/>
<circle cx="-27" cy="-11" r="3"/><circle cx="-9" cy="-11" r="3"/><circle cx="9" cy="-11" r="3"/><circle cx="27" cy="-11" r="3"/>
<circle cx="-18" cy="-1" r="3"/><circle cy="-1" r="3"/><circle cx="18" cy="-1" r="3"/>
<circle cx="-9" cy="9" r="3"/><circle cx="9" cy="9" r="3"/>
</g><circle cy="34" r="9" fill="#fa8667" strokeWidth="3"/></g>
</defs>
<g data-picture="ready">
<ellipse cx="126" cy="168" rx="116" ry="13" fill="#c6e4da"/>
<g stroke="#1b4147" strokeWidth="4" strokeLinejoin="round">
<rect x="12" y="36" width="162" height="111" rx="11" fill="#8db7b2"/>
<rect x="21" y="45" width="144" height="92" rx="5" fill="#fdfffb" strokeWidth="2"/>
<path d="M4 145h178v7q0 10-12 10H16Q4 162 4 152Z" fill="#cce1df"/>
<path d="M73 146h39v5H73z" fill="#799f9c" strokeWidth="2"/>
</g>
<path d="M45 87v10m10-19v28m10-18v8m10-34v57m10-41v27m10-36v46m10-30v13m10-24v35m10-24v13" fill="none" stroke="#038776" strokeWidth="6" strokeLinecap="round"/>
<use href="#speaker-unit" transform="translate(190 115) scale(.98)"/>
<path d="M181 36l-3-14m20 16 7-17m7 27 16-11" fill="none" stroke="#078275" strokeWidth="5" strokeLinecap="round"/>
</g>
<g data-picture="check">
<ellipse cx="116" cy="178" rx="85" ry="11" fill="#c7def2"/>
<use href="#speaker-unit" transform="translate(103 97) scale(1.28)"/>
<path d="M184 64q19 23 0 46m17-60q29 37 0 74m17-88q41 51 0 102" fill="none" stroke="#276bc3" strokeWidth="7" strokeLinecap="round"/>
</g>
<g data-picture="done" stroke="#e5fff6" fill="none" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round"><circle cx="130" cy="101" r="74"/><path d="M93 101l25 25 50-53"/></g>
<g data-picture="error" stroke="#a13a20" strokeWidth="10" fill="none" strokeLinecap="round"><path d="M71 63a72 72 0 1 1-7 64M68 27v43h44"/></g>
</svg>
  </div>;
}
