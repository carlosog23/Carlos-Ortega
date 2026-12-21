/* Prueba de la mudanza de Tequio. NO es Tequio: es un proyecto nuevo, vacío, que solo dice en qué cuenta está trabajando. */
function doGet() {
  const p = PropertiesService.getScriptProperties();
  return HtmlService.createHtmlOutput('<div style="font:20px/1.6 Arial;padding:40px">Este servidor trabaja en la cuenta:<br><b>' +
    Session.getEffectiveUser().getEmail() + '</b><br><br>Dato guardado: <b>' + (p.getProperty('DATO') || '(vacío)') + '</b><br>Última vuelta del reloj: <b>' + (p.getProperty('RELOJ') || '(todavía no)') + '</b></div>');
}
function preparar() {
  PropertiesService.getScriptProperties().setProperty('DATO', 'guardado por ' + Session.getEffectiveUser().getEmail());
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('reloj').timeBased().everyMinutes(5).create();
}
function reloj() {
  PropertiesService.getScriptProperties().setProperty('RELOJ', Session.getEffectiveUser().getEmail() + ' · ' + Utilities.formatDate(new Date(), 'America/Tijuana', 'HH:mm'));
}
