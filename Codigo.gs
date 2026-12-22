// Missão Selfie - Eliane & Lucas
var NOME_DA_PASTA = 'Fotos Casamento Eliane e Lucas';

// Antes deste momento o envio fica bloqueado
var ABRE = new Date('2026-12-26T00:00:00-03:00');

// Lista as selfies para o álbum do site
function doGet() {
  var fotos = [], arquivos = pasta_().getFiles();
  while (arquivos.hasNext()) {
    var f = arquivos.next();
    var m = f.getName().match(/^(.+) - Desafio (\d\d) - \d\d-\d\d-\d\d\.\w+$/);
    if (!m) continue;
    if (f.getSharingAccess() !== DriveApp.Access.ANYONE_WITH_LINK) liberar_(f);
    fotos.push({ id: f.getId(), nome: m[1], desafio: Number(m[2]), quando: f.getDateCreated().getTime() });
  }
  fotos.sort(function (a, b) { return b.quando - a.quando; });
  return ContentService.createTextOutput(JSON.stringify({ ok: true, fotos: fotos }))
    .setMimeType(ContentService.MimeType.JSON);
}

// Permite que a foto apareça no álbum (quem tem o link só visualiza)
function liberar_(arquivo) {
  arquivo.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
}

// Recebe as selfies enviadas pelo site
function doPost(e) {
  var ok = false;
  try { ok = salvarFoto(JSON.parse(e.postData.contents)); } catch (erro) { console.error(erro); }
  return ContentService.createTextOutput(JSON.stringify({ ok: ok }))
    .setMimeType(ContentService.MimeType.JSON);
}

// Rode esta função UMA vez no editor para autorizar e criar a pasta.
function configurar() {
  Logger.log('Pasta das fotos: ' + pasta_().getUrl());
}

function pasta_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('PASTA_ID');
  if (id) return DriveApp.getFolderById(id);
  var nova = DriveApp.createFolder(NOME_DA_PASTA);
  props.setProperty('PASTA_ID', nova.getId());
  return nova;
}

function salvarFoto(envio) {
  if (new Date() < ABRE) throw new Error('Ainda não começou');
  var numero = parseInt(envio.desafio, 10);
  var nome = String(envio.nome || '').replace(/[\\\/:*?"<>|]/g, '').trim().slice(0, 60);
  var tipo = String(envio.tipo || '');
  if (!nome || !(numero >= 1 && numero <= 19) || tipo.indexOf('image/') !== 0) {
    throw new Error('Envio inválido');
  }
  var bytes = Utilities.base64Decode(envio.dados);
  if (bytes.length > 20 * 1024 * 1024) throw new Error('Foto muito grande');

  var ext = (String(envio.arquivo).match(/\.[A-Za-z0-9]{2,5}$/) || ['.jpg'])[0];
  var hora = Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'HH-mm-ss');
  var titulo = nome + ' - Desafio ' + ('0' + numero).slice(-2) + ' - ' + hora + ext;
  liberar_(pasta_().createFile(Utilities.newBlob(bytes, tipo, titulo)));
  return true;
}
