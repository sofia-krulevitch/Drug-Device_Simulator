const DEVICE_ICONS = {
  infusion:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 150" fill="none" stroke="#5E8798" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="IV infusion pump on a pole, with a drug bag, drip chamber and tubing running to the patient's arm">
  <line x1="12" y1="141" x2="228" y2="141" stroke="#C9DEE5"/>
  <line x1="46" y1="14" x2="46" y2="134" stroke-width="3"/>
  <line x1="46" y1="14" x2="80" y2="14" stroke-width="3"/>
  <path d="M26 141 L46 130 L66 141"/>
  <circle cx="28" cy="141" r="3" fill="#fff"/><circle cx="64" cy="141" r="3" fill="#fff"/>
  <line x1="80" y1="14" x2="80" y2="19"/>
  <rect x="66" y="19" width="28" height="42" rx="9" fill="#fff"/>
  <path d="M68 40 H92 V52 a8 8 0 0 1 -8 8 H76 a8 8 0 0 1 -8 -8Z" fill="#BFE6EE" stroke="none"/>
  <line x1="73" y1="29" x2="87" y2="29" stroke="#9CC3D0"/>
  <line x1="80" y1="61" x2="80" y2="66"/>
  <rect x="75" y="66" width="10" height="18" rx="3" fill="#fff"/>
  <circle cx="80" cy="73" r="1.7" fill="#0A7C8C" stroke="none"/>
  <path d="M80 84 V98 C80 107 90 110 100 110" stroke="#7FB3C4" stroke-width="2.2"/>
  <line x1="46" y1="94" x2="100" y2="94" stroke-width="3"/>
  <rect x="100" y="66" width="70" height="60" rx="9" fill="#fff"/>
  <rect x="107" y="73" width="44" height="24" rx="4" fill="#12394A" stroke="none"/>
  <text x="112" y="90" font-family="ui-monospace,Menlo,monospace" font-size="14" font-weight="700" fill="#7CE0F0" stroke="none">125</text>
  <text x="136" y="90" font-family="ui-monospace,Menlo,monospace" font-size="6.5" fill="#7CE0F0" stroke="none">mL/h</text>
  <circle cx="160" cy="79" r="2.6" fill="#8EE0A6" stroke="none"/>
  <circle cx="113" cy="111" r="3.6" fill="#E4F0F3"/><circle cx="126" cy="111" r="3.6" fill="#E4F0F3"/><circle cx="139" cy="111" r="3.6" fill="#E4F0F3"/>
  <circle cx="156" cy="111" r="4.8" fill="#0A7C8C" stroke="#086573"/>
  <path d="M170 110 C186 110 190 125 206 125" stroke="#7FB3C4" stroke-width="2.2"/>
  <rect x="200" y="117" width="34" height="17" rx="8.5" fill="#F3D9C8" stroke="#D9AE96"/>
  <circle cx="206" cy="125" r="2.6" fill="#0A7C8C" stroke="none"/>
  <text x="98" y="31" font-family="Segoe UI,Helvetica,Arial,sans-serif" font-size="8.5" fill="#587584" stroke="none">Drug bag</text>
  <text x="135" y="60" text-anchor="middle" font-family="Segoe UI,Helvetica,Arial,sans-serif" font-size="8.5" fill="#587584" stroke="none">Infusion pump</text>
  <text x="217" y="111" text-anchor="middle" font-family="Segoe UI,Helvetica,Arial,sans-serif" font-size="8.5" fill="#587584" stroke="none">IV line</text>
</svg>`,
  nebulizer:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 150" fill="none" stroke="#5E8798" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Nebulizer with a compressor unit, tubing, medication cup and mouthpiece">
  <line x1="8" y1="133" x2="232" y2="133" stroke="#C9DEE5"/>
  <rect x="14" y="66" width="84" height="62" rx="11" fill="#fff"/>
  <line x1="26" y1="80" x2="54" y2="80" stroke="#C9DEE5"/><line x1="26" y1="87" x2="54" y2="87" stroke="#C9DEE5"/><line x1="26" y1="94" x2="54" y2="94" stroke="#C9DEE5"/>
  <circle cx="80" cy="80" r="6.5" fill="#0A7C8C" stroke="#086573"/>
  <circle cx="80" cy="100" r="2.6" fill="#8EE0A6" stroke="none"/>
  <rect x="98" y="104" width="7" height="9" rx="2" fill="#E4F0F3"/>
  <path d="M105 108 C130 108 128 120 150 118" stroke="#7FB3C4" stroke-width="2.6"/>
  <rect x="150" y="98" width="26" height="32" rx="8" fill="#fff"/>
  <path d="M152 114 H174 V123 a6 6 0 0 1 -6 6 H158 a6 6 0 0 1 -6 -6Z" fill="#BFE6EE" stroke="none"/>
  <rect x="153" y="87" width="20" height="11" rx="3" fill="#E4F0F3"/>
  <rect x="170" y="85" width="48" height="12" rx="6" fill="#fff"/>
  <circle cx="162" cy="106" r="1.3" fill="#7FB3C4" stroke="none"/><circle cx="166" cy="102" r="1.1" fill="#7FB3C4" stroke="none"/><circle cx="159" cy="103" r="1" fill="#7FB3C4" stroke="none"/>
  <circle cx="224" cy="86" r="1.7" fill="#7FB3C4" stroke="none"/><circle cx="230" cy="92" r="1.4" fill="#7FB3C4" stroke="none"/><circle cx="226" cy="98" r="1.8" fill="#7FB3C4" stroke="none"/><circle cx="233" cy="82" r="1.1" fill="#7FB3C4" stroke="none"/>
  <text x="56" y="59" text-anchor="middle" font-family="Segoe UI,Helvetica,Arial,sans-serif" font-size="8.5" fill="#587584" stroke="none">Compressor</text>
  <text x="163" y="145" text-anchor="middle" font-family="Segoe UI,Helvetica,Arial,sans-serif" font-size="8.5" fill="#587584" stroke="none">Medication cup</text>
  <text x="194" y="76" text-anchor="middle" font-family="Segoe UI,Helvetica,Arial,sans-serif" font-size="8.5" fill="#587584" stroke="none">Mouthpiece</text>
</svg>`,
  autoinjector:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 150" fill="none" stroke="#5E8798" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Subcutaneous autoinjector pen with a cap, drug window and needle shield">
  <ellipse cx="120" cy="128" rx="82" ry="5" fill="#DCEBF0" stroke="none"/>
  <g transform="rotate(-14 120 76)">
    <rect x="56" y="60" width="112" height="32" rx="10" fill="#fff"/>
    <rect x="84" y="68" width="50" height="16" rx="8" fill="#BFE6EE"/>
    <line x1="102" y1="68" x2="102" y2="84" stroke="#9CC3D0"/>
    <rect x="30" y="62" width="30" height="28" rx="8" fill="#0A7C8C" stroke="#086573"/>
    <line x1="40" y1="68" x2="40" y2="84" stroke="#fff" opacity=".55"/><line x1="46" y1="68" x2="46" y2="84" stroke="#fff" opacity=".55"/><line x1="52" y1="68" x2="52" y2="84" stroke="#fff" opacity=".55"/>
    <rect x="164" y="70" width="8" height="12" rx="2" fill="#E4F0F3"/>
    <rect x="170" y="66" width="30" height="20" rx="6" fill="#F6B35C" stroke="#C98A1B"/>
  </g>
  <text x="47" y="140" text-anchor="middle" font-family="Segoe UI,Helvetica,Arial,sans-serif" font-size="8.5" fill="#587584" stroke="none">Cap</text>
  <text x="116" y="112" text-anchor="middle" font-family="Segoe UI,Helvetica,Arial,sans-serif" font-size="8.5" fill="#587584" stroke="none">Drug window</text>
  <text x="188" y="44" text-anchor="middle" font-family="Segoe UI,Helvetica,Arial,sans-serif" font-size="8.5" fill="#587584" stroke="none">Needle shield</text>
</svg>`,
  wearable:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 150" fill="none" stroke="#5E8798" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Wearable infusion patch stuck to the upper arm, with a drug reservoir window and status light">
  <rect x="10" y="88" width="220" height="46" rx="23" fill="#F3D9C8" stroke="#D9AE96"/>
  <rect x="62" y="82" width="116" height="10" rx="5" fill="#DCEFF4" stroke="#9CC3D0"/>
  <path d="M78 83 C78 54 98 45 120 45 C142 45 162 54 162 83 Z" fill="#fff"/>
  <rect x="100" y="58" width="40" height="14" rx="7" fill="#BFE6EE"/>
  <circle cx="92" cy="73" r="2.7" fill="#8EE0A6" stroke="none"/>
  <circle cx="149" cy="68" r="4.2" fill="#0A7C8C" stroke="#086573"/>
  <line x1="120" y1="92" x2="120" y2="102" stroke="#0A7C8C" stroke-dasharray="2 2"/>
  <text x="120" y="37" text-anchor="middle" font-family="Segoe UI,Helvetica,Arial,sans-serif" font-size="8.5" fill="#587584" stroke="none">Drug reservoir</text>
  <text x="80" y="56" text-anchor="end" font-family="Segoe UI,Helvetica,Arial,sans-serif" font-size="8.5" fill="#587584" stroke="none">Status light</text>
  <text x="120" y="118" text-anchor="middle" font-family="Segoe UI,Helvetica,Arial,sans-serif" font-size="8.5" fill="#7A5A48" stroke="none">Adhesive pad on skin</text>
</svg>`,
  syringe:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 150" fill="none" stroke="#5E8798" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Prefilled syringe with a plunger, finger flange, barrel holding the drug, and an orange needle shield">
  <ellipse cx="120" cy="126" rx="84" ry="5" fill="#DCEBF0" stroke="none"/>
  <g transform="rotate(-10 120 76)">
    <rect x="20" y="64" width="9" height="26" rx="3" fill="#0A7C8C" stroke="#086573"/>
    <line x1="29" y1="77" x2="98" y2="77" stroke-width="3"/>
    <rect x="66" y="62" width="9" height="30" rx="3" fill="#fff"/>
    <rect x="75" y="67" width="86" height="20" rx="4" fill="#fff"/>
    <rect x="102" y="69" width="57" height="16" fill="#BFE6EE" stroke="none"/>
    <rect x="96" y="68" width="7" height="18" rx="2" fill="#7C8E99"/>
    <line x1="112" y1="69" x2="112" y2="85" stroke="#9CC3D0"/><line x1="124" y1="69" x2="124" y2="85" stroke="#9CC3D0"/><line x1="136" y1="69" x2="136" y2="85" stroke="#9CC3D0"/>
    <rect x="161" y="73" width="8" height="8" rx="2" fill="#E4F0F3"/>
    <rect x="169" y="71" width="36" height="12" rx="6" fill="#F6B35C" stroke="#C98A1B"/>
  </g>
  <text x="32" y="119" text-anchor="middle" font-family="Segoe UI,Helvetica,Arial,sans-serif" font-size="8.5" fill="#587584" stroke="none">Plunger</text>
  <text x="122" y="108" text-anchor="middle" font-family="Segoe UI,Helvetica,Arial,sans-serif" font-size="8.5" fill="#587584" stroke="none">Barrel (drug)</text>
  <text x="190" y="52" text-anchor="middle" font-family="Segoe UI,Helvetica,Arial,sans-serif" font-size="8.5" fill="#587584" stroke="none">Needle shield</text>
</svg>`,
  pen:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 150" fill="none" stroke="#5E8798" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Pen injector with a dose dial, dose window, drug cartridge and pen needle">
  <ellipse cx="120" cy="128" rx="84" ry="5" fill="#DCEBF0" stroke="none"/>
  <g transform="rotate(-8 120 76)">
    <rect x="14" y="62" width="30" height="28" rx="8" fill="#0A7C8C" stroke="#086573"/>
    <line x1="22" y1="68" x2="22" y2="84" stroke="#fff" opacity=".55"/><line x1="28" y1="68" x2="28" y2="84" stroke="#fff" opacity=".55"/><line x1="34" y1="68" x2="34" y2="84" stroke="#fff" opacity=".55"/>
    <rect x="44" y="64" width="62" height="24" rx="6" fill="#fff"/>
    <rect x="54" y="71" width="26" height="10" rx="3" fill="#12394A" stroke="none"/>
    <text x="67" y="79" text-anchor="middle" font-family="ui-monospace,Menlo,monospace" font-size="8" font-weight="700" fill="#7CE0F0" stroke="none">0.5</text>
    <rect x="106" y="66" width="62" height="20" rx="4" fill="#fff"/>
    <rect x="110" y="69" width="50" height="14" rx="3" fill="#BFE6EE"/>
    <rect x="168" y="72" width="10" height="8" rx="2" fill="#E4F0F3"/>
    <line x1="178" y1="76" x2="204" y2="76" stroke-width="1"/>
    <rect x="178" y="71" width="16" height="10" rx="3" fill="#F6B35C" stroke="#C98A1B"/>
  </g>
  <text x="30" y="112" text-anchor="middle" font-family="Segoe UI,Helvetica,Arial,sans-serif" font-size="8.5" fill="#587584" stroke="none">Dose dial</text>
  <text x="76" y="54" text-anchor="middle" font-family="Segoe UI,Helvetica,Arial,sans-serif" font-size="8.5" fill="#587584" stroke="none">Dose window</text>
  <text x="140" y="112" text-anchor="middle" font-family="Segoe UI,Helvetica,Arial,sans-serif" font-size="8.5" fill="#587584" stroke="none">Drug cartridge</text>
  <text x="202" y="56" text-anchor="middle" font-family="Segoe UI,Helvetica,Arial,sans-serif" font-size="8.5" fill="#587584" stroke="none">Pen needle</text>
</svg>`,
  jet:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 150" fill="none" stroke="#5E8798" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Needle-free jet injector with a pressure chamber, drug ampoule, nozzle and a stream of drug entering the skin">
  <rect x="150" y="116" width="82" height="22" rx="8" fill="#F3D9C8" stroke="#D9AE96"/>
  <rect x="26" y="46" width="108" height="38" rx="12" fill="#fff"/>
  <rect x="34" y="54" width="34" height="22" rx="5" fill="#E4F0F3"/>
  <path d="M40 66 h22 M40 60 h22 M40 72 h22" stroke="#9CC3D0"/>
  <rect x="74" y="56" width="34" height="18" rx="5" fill="#BFE6EE"/>
  <rect x="48" y="84" width="30" height="40" rx="9" fill="#fff"/>
  <circle cx="118" cy="62" r="5" fill="#0A7C8C" stroke="#086573"/>
  <rect x="134" y="55" width="22" height="20" rx="4" fill="#0A7C8C" stroke="#086573"/>
  <path d="M156 65 L184 94" stroke="#0A7C8C" stroke-dasharray="3 3" stroke-width="2"/>
  <path d="M160 62 L190 90 M156 70 L180 98" stroke="#7FB3C4" stroke-dasharray="2 3"/>
  <circle cx="190" cy="114" r="3" fill="#7FB3C4" stroke="none"/><circle cx="200" cy="112" r="2" fill="#7FB3C4" stroke="none"/><circle cx="180" cy="112" r="2" fill="#7FB3C4" stroke="none"/>
  <text x="50" y="38" text-anchor="middle" font-family="Segoe UI,Helvetica,Arial,sans-serif" font-size="8.5" fill="#587584" stroke="none">Pressure chamber</text>
  <text x="108" y="120" text-anchor="middle" font-family="Segoe UI,Helvetica,Arial,sans-serif" font-size="8.5" fill="#587584" stroke="none">Drug ampoule</text>
  <text x="150" y="40" text-anchor="middle" font-family="Segoe UI,Helvetica,Arial,sans-serif" font-size="8.5" fill="#587584" stroke="none">Nozzle (no needle)</text>
  <text x="196" y="132" text-anchor="middle" font-family="Segoe UI,Helvetica,Arial,sans-serif" font-size="8.5" fill="#7A5A48" stroke="none">Skin</text>
</svg>`,
  vial:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 150" fill="none" stroke="#5E8798" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="A drug vial and a syringe packaged together as a kit">
  <ellipse cx="120" cy="128" rx="84" ry="5" fill="#DCEBF0" stroke="none"/>
  <rect x="52" y="40" width="46" height="12" rx="3" fill="#0A7C8C" stroke="#086573"/>
  <rect x="58" y="34" width="34" height="8" rx="2" fill="#7C8E99"/>
  <path d="M58 52 h34 v10 q8 4 8 14 v40 q0 6 -6 6 h-38 q-6 0 -6 -6 v-40 q0 -10 8 -14 z" fill="#fff"/>
  <path d="M52 92 h46 v26 q0 4 -4 4 h-38 q-4 0 -4 -4 z" fill="#BFE6EE" stroke="none"/>
  <rect x="56" y="80" width="38" height="22" rx="2" fill="#F8FBFC"/><line x1="61" y1="87" x2="89" y2="87"/><line x1="61" y1="93" x2="82" y2="93"/>
  <g transform="rotate(-12 170 84)">
    <rect x="118" y="74" width="8" height="22" rx="3" fill="#0A7C8C" stroke="#086573"/>
    <line x1="126" y1="85" x2="150" y2="85" stroke-width="3"/>
    <rect x="146" y="73" width="7" height="24" rx="3" fill="#fff"/>
    <rect x="153" y="77" width="56" height="16" rx="4" fill="#fff"/>
    <rect x="165" y="79" width="42" height="12" fill="#BFE6EE" stroke="none"/>
    <rect x="209" y="82" width="6" height="6" rx="2" fill="#E4F0F3"/>
    <line x1="215" y1="85" x2="232" y2="85" stroke-width="1"/>
  </g>
  <text x="75" y="24" text-anchor="middle" font-family="Segoe UI,Helvetica,Arial,sans-serif" font-size="8.5" fill="#587584" stroke="none">Vial (drug)</text>
  <text x="170" y="142" text-anchor="middle" font-family="Segoe UI,Helvetica,Arial,sans-serif" font-size="8.5" fill="#587584" stroke="none">Syringe (supplied in the kit)</text>
</svg>`,
vialonly:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 150" fill="none" stroke="#5E8798" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="A drug vial only; the patient obtains their own syringe (shown as a dashed outline)">
  <ellipse cx="120" cy="128" rx="84" ry="5" fill="#DCEBF0" stroke="none"/>
  <rect x="52" y="40" width="46" height="12" rx="3" fill="#0A7C8C" stroke="#086573"/>
  <rect x="58" y="34" width="34" height="8" rx="2" fill="#7C8E99"/>
  <path d="M58 52 h34 v10 q8 4 8 14 v40 q0 6 -6 6 h-38 q-6 0 -6 -6 v-40 q0 -10 8 -14 z" fill="#fff"/>
  <path d="M52 92 h46 v26 q0 4 -4 4 h-38 q-4 0 -4 -4 z" fill="#BFE6EE" stroke="none"/>
  <rect x="56" y="80" width="38" height="22" rx="2" fill="#F8FBFC"/><line x1="61" y1="87" x2="89" y2="87"/><line x1="61" y1="93" x2="82" y2="93"/>
  <g transform="rotate(-12 170 84)" stroke="#B5C6CE" stroke-dasharray="3 3" opacity="0.9">
    <rect x="118" y="74" width="8" height="22" rx="3"/>
    <line x1="126" y1="85" x2="150" y2="85" stroke-width="2"/>
    <rect x="146" y="73" width="7" height="24" rx="3"/>
    <rect x="153" y="77" width="56" height="16" rx="4"/>
    <line x1="215" y1="85" x2="232" y2="85" stroke-width="1"/>
  </g>
  <text x="75" y="24" text-anchor="middle" font-family="Segoe UI,Helvetica,Arial,sans-serif" font-size="8.5" fill="#587584" stroke="none">Vial (drug)</text>
  <text x="158" y="142" text-anchor="middle" font-family="Segoe UI,Helvetica,Arial,sans-serif" font-size="8.5" fill="#587584" stroke="none">Patient brings their own syringe</text>
</svg>`
};
