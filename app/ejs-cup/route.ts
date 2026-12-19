export const dynamic = "force-dynamic";
export function GET() {
 return new Response(`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#ffffff">
<title>EJS Elegant Jewellery Schoole — Cup Studio</title>
<link rel="icon" href="/cup-assets/ejs-schoole.webp">
<link rel="stylesheet" href="/cup-assets/fonts.css">
<link rel="stylesheet" href="/cup-assets/studio.css?v=mobile2">
</head>
<body>
<div id="device">
<header>
 <div class="brand"><img id="ejsBrand" src="/cup-assets/ejs-schoole.webp" alt="EJS Elegant Jewellery Schoole"><span>Cup Studio</span></div>
 <div class="push"></div>
 <button type="button" id="fullscreen" class="sq" hidden aria-label="Enter full screen" title="Enter full screen"><i data-icon="expand"></i></button>
 <button class="sq" id="undo" disabled title="Undo" aria-label="Undo"><i data-icon="undo"></i></button>
 <button class="sq" id="redo" disabled title="Redo" aria-label="Redo"><i data-icon="redo"></i></button>
</header>
<main>
 <section class="editor" aria-labelledby="wrapTitle">
  <div class="line sectionHead">
   <h1 id="wrapTitle">Your design</h1>
   <div class="push"></div>
   <button id="browse" style="font-size:.82rem;text-decoration:underline;text-underline-offset:.18rem;color:#235038;height:100%;margin-right:1rem" disabled>Browse files</button>
   <span class="dimensions" title="Fixed white print area"><i data-icon="lock"></i>20 × 9 cm</span>
  </div>
  <div id="board">
    <canvas id="art" width="2400" height="1080" aria-label="Cup wrap with two gold photo frames and a centred EJS logo on white"></canvas>
    <button class="frame" data-crop="0" aria-label="Upload photo to left frame" title="Upload left photo" disabled></button>
    <button class="frame" data-crop="1" aria-label="Upload photo to right frame" title="Upload right photo" disabled></button>
    <button id="nameTarget" aria-label="Enter your name on the cup" title="Enter your name"></button>
  </div>
  <div class="pairs">
    <div class="pair" data-slot="0">
     <button data-swap="0" aria-label="Upload left photo" disabled><i data-icon="upload"></i><span>Upload left photo</span></button>
     <button hidden data-crop="0" title="Crop left photo" aria-label="Crop left photo"><i data-icon="crop"></i></button>
    </div>
    <div class="pair" data-slot="1">
     <button data-swap="1" aria-label="Upload right photo" disabled><i data-icon="upload"></i><span>Upload right photo</span></button>
     <button hidden data-crop="1" title="Crop right photo" aria-label="Crop right photo"><i data-icon="crop"></i></button>
    </div>
  </div>
  <div class="nameArea">
    <label for="name">Your name</label>
    <div class="nameField"><input type="text" id="name" dir="auto" required maxlength="90" placeholder="Enter your name" autocomplete="off" spellcheck="false" enterkeyhint="done"><button hidden id="clearName" aria-label="Clear name" title="Clear name"><i data-icon="close"></i></button></div>
  </div>
 </section>
  <section class="live" aria-labelledby="liveTitle">
  <div class="liveHead">
   <h2 id="liveTitle"><i data-icon="mug"></i>Live preview</h2>
   <span class="rotateHint">Drag to rotate</span>
   <div class="push"></div>
   <button class="link" id="resetCups" title="Reset cup angles" hidden><i data-icon="reset"></i>Reset</button>
   <button class="plain enlarge" data-action="preview" title="Expand cup preview" aria-label="Expand cup preview"><i data-icon="fit"></i><span>Expand</span></button>
  </div>
  <div class="liveGallery">
   <canvas class="liveMug" role="slider" tabindex="0" aria-label="Rotate left cup" aria-valuemin="-112" aria-valuemax="112" aria-valuenow="-90" width="606" height="606"></canvas>
   <canvas class="liveMug" role="slider" tabindex="0" aria-label="Rotate centre cup" aria-valuemin="-112" aria-valuemax="112" aria-valuenow="0" width="606" height="606"></canvas>
   <canvas class="liveMug" role="slider" tabindex="0" aria-label="Rotate right cup" aria-valuemin="-112" aria-valuemax="112" aria-valuenow="90" width="606" height="606"></canvas>
  </div>
 </section>
 <div class="saveBar">
  <button id="save" aria-describedby="guide" class="btn primary" disabled><i data-icon="upload"></i>Save design</button>
  <span id="guide" role="status">Add both photos and your name to continue.</span>
  <p id="failure" role="alert" hidden></p>
 </div>
</main>
</div>
<input type="file" id="file" accept="image/*" hidden>
<dialog id="modal" aria-labelledby="dialogTitle"></dialog>
<div id="toast" role="status" aria-live="polite"></div>
<script src="/cup-assets/studio.js?v=photos1"></script>
</body></html>
`, {headers:{
  "Content-Type":"text/html; charset=utf-8",
  "Cache-Control":"private, no-store",
  "X-Content-Type-Options":"nosniff",
  "Referrer-Policy":"no-referrer",
  "X-Robots-Tag":"noindex, nofollow",
  "Content-Security-Policy":"default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'"
 }});
}
