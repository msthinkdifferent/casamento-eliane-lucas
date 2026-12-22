// Missão Selfie - Eliane & Lucas
var NOME_DA_PASTA = 'Fotos Casamento Eliane e Lucas';

// Antes deste momento o envio fica bloqueado
var ABRE = new Date('2026-12-26T18:00:00-03:00');

// Teste antes da data (link com ?teste=1). Depois deste momento o teste fecha sozinho.
var TESTE_ATE = new Date('2026-12-22T23:59:00-03:00');

// Mesmos textos e mesma ordem dos desafios do site: vão no nome do arquivo
var DESAFIOS = [
  'Selfie com os noivos',
  'Selfie brindando com os noivos',
  'Selfie fazendo careta com os noivos',
  'Selfie com os noivos fazendo coração com as mãos',
  'Selfie bebendo alguma coisa',
  'Selfie brindando com alguém que você acabou de conhecer',
  'Selfie com o seu doce favorito',
  'Selfie dando aquela mordida no bolo ou no docinho',
  'Selfie com a sua mesa inteira',
  'Selfie com o convidado mais novo da festa',
  'Selfie com alguém vestindo a mesma cor que você',
  'Selfie com alguém da família dos noivos',
  'Selfie com quem te acompanha na festa',
  'Selfie na pista fazendo sua melhor pose de dança',
  'Selfie com a galera cantando junto',
  'Selfie pulando com os amigos',
  'Selfie mandando um beijo para os noivos',
  'Selfie com a decoração que você mais gostou',
  'Selfie com seu sorriso mais emocionado'
];

// Lista as selfies para o álbum do site
function doGet(e) {
  var vendoTeste = !!(e && e.parameter && e.parameter.teste);
  var fotos = [], arquivos = pasta_().getFiles();
  while (arquivos.hasNext()) {
    var f = arquivos.next();
    var m = f.getName().match(/^(.+?) - Desafio (\d\d)(?: - .+)? - \d\d-\d\d-\d\d\.\w+$/);
    if (!m || (!vendoTeste && m[1].indexOf('TESTE ') === 0)) continue;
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
  var teste = new Date() < ABRE;
  if (teste && !(envio.teste === true && new Date() < TESTE_ATE)) throw new Error('Ainda não começou');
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
  var titulo = (teste ? 'TESTE ' : '') + nome + ' - Desafio ' + ('0' + numero).slice(-2) + ' - ' + DESAFIOS[numero - 1] + ' - ' + hora + ext;
  liberar_(pasta_().createFile(Utilities.newBlob(bytes, tipo, titulo)));
  return true;
}
