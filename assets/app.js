const $ = id => document.getElementById(id);

function onlyDigits(s) { return String(s).replace(/\D+/g, ''); }
function ensureEven(s) { return (s.length % 2 ? '0' + s : s); }

function updateRangeLabels() {
  $('scaleVal').textContent = $('scale').value;
  $('heightVal').textContent = $('height').value;
}
['input','change'].forEach(e=>{
  $('scale').addEventListener(e, updateRangeLabels);
  $('height').addEventListener(e, updateRangeLabels);
});
updateRangeLabels();

function render() {
  const fmt = $('format').value;
  let code = onlyDigits($('code').value);
  const scale = Number($('scale').value);
  const height = Number($('height').value);
  const showText = $('includetext').checked;
  const padOdd = $('padOdd').checked;
  const bg = $('transparentBg').checked ? 'transparent' : '#fff';
  $('svgout').style.background = bg;
  $('status').textContent = '';

  if (!code) return $('status').textContent = 'Введите цифры.';
  if (fmt === 'interleaved2of5' && code.length % 2 && padOdd) code = ensureEven(code);

  try {
    $('svgout').innerHTML = '';
    JsBarcode("#svgout", code, {
      format: fmt,
      lineColor: "#000",
      background: bg,
      width: scale,
      height: height,
      margin: 14,
      displayValue: showText,
      font: "ui-monospace, monospace",
      fontOptions: "bold",
      textMargin: 6,
    });
    $('metaInfo').textContent = `${fmt.toUpperCase()} • ${code.length} цифр`;
  } catch (e) {
    $('status').textContent = 'Ошибка: ' + e.message;
  }
}

function downloadSVG() {
  const svg = $('svgout');
  if (!svg || !svg.children.length)
    return $('status').textContent = 'Сначала сгенерируйте штрихкод.';

  const source = new XMLSerializer().serializeToString(svg);
  const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `barcode-${$('format').value}-${onlyDigits($('code').value)}.svg`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}

$('btnPreview').addEventListener('click', render);
$('btnDownload').addEventListener('click', downloadSVG);