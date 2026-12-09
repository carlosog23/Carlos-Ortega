/**
 * Tequio · Relevo de correos
 * ----------------------------------------------------------------------------
 * Este pequeño script se instala en una cuenta de Gmail ADICIONAL
 * (por ejemplo tlamatini023@gmail.com o tequio023@gmail.com) para que Tequio
 * pueda seguir enviando correos cuando la cuenta de la Supervisión
 * (supervision050sep@gmail.com) ya usó su cuota del día.
 *
 * Instalación (una sola vez en cada cuenta adicional):
 *  1. Entre a script.google.com con la cuenta adicional y cree un proyecto nuevo
 *     llamado «Tequio · Relevo de correos». Pegue este archivo completo.
 *  2. Configuración del proyecto (engrane) › Propiedades del script › agregue
 *     CLAVE = la misma clave secreta que está en RELEVO_CLAVE del servidor de Tequio.
 *  3. Ejecute la función «autorizar» y acepte los permisos.
 *  4. Implementar › Nueva implementación › Aplicación web:
 *       Ejecutar como: Yo   ·   Quién tiene acceso: Cualquier persona
 *     Copie la URL que termina en /exec y agréguela a RELEVOS en el servidor de Tequio.
 *
 * El relevo solo envía si recibe la clave correcta. No guarda nada.
 */

function autorizar() {
  const clave = PropertiesService.getScriptProperties().getProperty('CLAVE');
  Logger.log('Cuenta: ' + Session.getEffectiveUser().getEmail());
  Logger.log('Correos disponibles hoy: ' + MailApp.getRemainingDailyQuota());
  Logger.log(clave && clave.length >= 20 ? 'La CLAVE está puesta.' : 'Falta poner la CLAVE (al menos 20 caracteres) en las propiedades del script.');
}

function doGet() {
  return ContentService.createTextOutput('Tequio · Relevo de correos');
}

function doPost(e) {
  let q = {};
  try { q = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (err) { return resp_({ ok: false, error: 'Petición no válida' }); }
  const clave = PropertiesService.getScriptProperties().getProperty('CLAVE') || '';
  if (clave.length < 20 || !igual_(String(q.clave || ''), clave)) return resp_({ ok: false, error: 'Clave incorrecta' });
  try {
    if (q.accion === 'cuota') return resp_({ ok: true, cuota: MailApp.getRemainingDailyQuota(), cuenta: Session.getEffectiveUser().getEmail() });
    if (q.accion === 'enviar') {
      const m = q.mensaje || {}, op = {};
      ['to', 'cc', 'bcc', 'subject', 'body', 'htmlBody', 'name', 'replyTo', 'noReply'].forEach(k => { if (m[k] !== undefined && m[k] !== null && m[k] !== '') op[k] = m[k]; });
      if (!op.to && !op.cc && !op.bcc) return resp_({ ok: false, error: 'Sin destinatarios' });
      if (op.subject === undefined) op.subject = '';
      if (op.body === undefined) op.body = '';
      if (m.attachments && m.attachments.length) op.attachments = m.attachments.map(blob_);
      if (m.inlineImages) { op.inlineImages = {}; Object.keys(m.inlineImages).forEach(k => { op.inlineImages[k] = blob_(m.inlineImages[k]); }); }
      MailApp.sendEmail(op);
      return resp_({ ok: true, cuota: MailApp.getRemainingDailyQuota() });
    }
    return resp_({ ok: false, error: 'Acción desconocida' });
  } catch (err) {
    return resp_({ ok: false, error: String(err && err.message || err), cuota: cuotaSegura_() });
  }
}

function blob_(a) { return Utilities.newBlob(Utilities.base64Decode(a.d), a.t || 'application/octet-stream', a.n || 'archivo'); }
function cuotaSegura_() { try { return MailApp.getRemainingDailyQuota(); } catch (e) { return 0; } }
function resp_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function igual_(a, b) { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; }
