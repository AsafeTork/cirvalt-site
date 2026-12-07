// CIRVALT MODULE
// ID: CV-CORP-IMPACT-87dfafc8-2119-461d-be1b-ca8365659182
// DOMAIN: IMPACT
// PURPOSE: site/admin/panel.js
// CIRVALT MODULE: CV-IMPACT-SECTION-9a30d56f-bd72-4832-801d-4f7595652a14 | Responsabilidade: site/admin/panel.js. Mantenha esta lógica neste módulo e conecte outros domínios por contratos explícitos.
(() => {
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const state = { station: null, mqtt: null, timer: null, toast: null, adminToken: sessionStorage.getItem('cirvalt-admin-token') || '' };
  const apiUrl = (path) => new URL(path, location.origin).toString();
  let csrfToken = '';
  const gate = $('#admin-gate');
  const frame = $('#admin-frame');
  const loginFeedback = $('#login-feedback');
  function showLogin(message, tone = 'neutral') {
    gate.hidden = false; frame.hidden = true; $('#admin-logout').hidden = true;
    $('#admin-email').disabled = false; $('#admin-password').disabled = false; $('#admin-submit').disabled = false;
    loginFeedback.textContent = message;
    loginFeedback.classList.toggle('error', tone === 'error');
    loginFeedback.classList.toggle('unavailable', tone === 'unavailable');
    if (state.timer) clearInterval(state.timer);
    state.timer = null;
  }
  function showUnavailable(message) {
    showLogin(message, 'unavailable');
    $('#admin-email').disabled = true; $('#admin-password').disabled = true; $('#admin-submit').disabled = true;
    $('#admin-setup-open').hidden = true;
  }
  function showPanel() {
    gate.hidden = true; frame.hidden = false; $('#admin-logout').hidden = false;
  }
  const setText = (selector, value) => { const node = $(selector); if (node) node.textContent = value; };
  const statusLed = (selector, kind) => { const node = $(selector); if (node) node.className = `led ${kind || ''}`; };
  const fmtTime = (value) => {
    if (!value) return 'Ainda não recebeu telemetria.';
    const date = new Date(value);
    return Number.isNaN(date.valueOf()) ? `Última atualização: ${value}` : `Última atualização: ${date.toLocaleString('pt-BR')}`;
  };
  async function api(path, options = {}) {
    const method = (options.method || 'GET').toUpperCase();
    const headers = {'Content-Type':'application/json', ...(options.headers || {})};
    if (!['GET','HEAD','OPTIONS'].includes(method) && csrfToken) headers['X-CSRF-Token'] = csrfToken;
    if (state.adminToken) headers.Authorization = `Bearer ${state.adminToken}`;
    const response = await fetch(apiUrl(path), {cache:'no-store', credentials:'same-origin', ...options, headers});
    const data = response.status === 204 ? {} : await response.json().catch(() => ({}));
    if (response.status === 401 && path.startsWith('/v1/admin/') && path !== '/v1/admin/login') {
      state.adminToken = ''; sessionStorage.removeItem('cirvalt-admin-token');
      showLogin('Sessão expirada. Entre novamente.');
    }
    if (!response.ok) throw Object.assign(new Error(data.detail || data.error || `HTTP ${response.status}`), {status:response.status});
    return data;
  }
  function toast(message, error = false) {
    const node = $('#toast');
    node.textContent = message;
    node.classList.toggle('error', error);
    node.hidden = false;
    clearTimeout(state.toast);
    state.toast = setTimeout(() => { node.hidden = true; }, 3400);
  }
  async function bootstrapAdmin() {
    try {
      const csrf = await fetch(apiUrl('/v1/csrf'), {cache:'no-store'});
      if (!csrf.ok) throw new Error('Painel indisponível: o serviço administrativo não está conectado a esta publicação.');
      csrfToken = (await csrf.json()).csrf_token || '';
      let sessionStatus;
      try { await api('/v1/admin/session'); sessionStatus = 200; } catch (error) { sessionStatus = error.status || 503; }
      if (sessionStatus === 200) {
        showPanel(); await refreshAll();
        if (location.hash === '#estacao') await loadMqtt();
        state.timer = setInterval(refreshStation, 5000); return;
      }
      if (sessionStatus === 401) showLogin('Entre com sua conta administrativa.');
      else throw new Error('Não foi possível verificar o acesso administrativo.');
      if (sessionStatus === 401) {
        const status = await fetch(apiUrl('/v1/admin/bootstrap-status'), {cache:'no-store'});
        if (status.ok) $('#admin-setup-open').hidden = !(await status.json()).available;
      }
    } catch (error) { showUnavailable(error.message || 'Painel administrativo indisponível nesta publicação.'); }
  }
  $('#admin-setup-open').addEventListener('click', () => {
    $('#admin-login').hidden = true; $('#admin-setup-open').hidden = true;
    $('#admin-setup').hidden = false; $('#setup-name').focus();
  });
  $('#admin-setup-cancel').addEventListener('click', () => {
    $('#admin-setup').hidden = true; $('#admin-login').hidden = false;
    $('#admin-setup-open').hidden = false; $('#admin-email').focus();
  });
  $('#admin-setup').addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = $('#setup-submit'); const feedback = $('#setup-feedback');
    if ($('#setup-password').value !== $('#setup-password-confirm').value) {
      feedback.textContent = 'As senhas não coincidem.'; feedback.classList.add('error'); return;
    }
    button.disabled = true; button.textContent = 'Configurando…'; feedback.textContent = 'Criando o acesso…'; feedback.classList.remove('error');
    try {
      const form = new FormData(event.currentTarget);
      await api('/v1/admin/bootstrap', {method:'POST', body:JSON.stringify({
        display_name:form.get('display_name'), email:form.get('email'),
        password:form.get('password'), privacy_acknowledged:$('#setup-privacy').checked,
      })});
      csrfToken = (await (await fetch(apiUrl('/v1/csrf'), {cache:'no-store'})).json()).csrf_token || csrfToken;
      $('#setup-password').value = ''; $('#setup-password-confirm').value = '';
      showPanel(); await refreshAll(); state.timer = setInterval(refreshStation, 5000);
    } catch (error) {
      const messages = {
        admin_setup_localhost_only: 'A configuração inicial não está disponível nesta origem.',
        admin_setup_closed: 'A configuração inicial já foi concluída. Entre com a conta autorizada.',
        privacy_notice_required: 'Confirme o aviso de privacidade para continuar.',
        account_unavailable: 'Este e-mail já possui uma conta. Entre pelo login administrativo.',
      };
      feedback.textContent = messages[error.message] || `Não foi possível configurar: ${error.message}`; feedback.classList.add('error');
    } finally { button.disabled = false; button.textContent = 'Criar administrador'; }
  });
  $('#admin-login').addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = $('#admin-submit'); button.disabled = true; button.textContent = 'Verificando…';
    loginFeedback.textContent = 'Validando acesso…'; loginFeedback.classList.remove('error');
    try {
      const form = new FormData(event.currentTarget);
      const login = await api('/v1/admin/login', {method:'POST', body:JSON.stringify({email:form.get('email'), password:form.get('password')})});
      state.adminToken = login.token || ''; sessionStorage.setItem('cirvalt-admin-token', state.adminToken);
      $('#admin-password').value = '';
      csrfToken = (await (await fetch(apiUrl('/v1/csrf'), {cache:'no-store'})).json()).csrf_token || csrfToken;
      showPanel(); await refreshAll();
      if (location.hash === '#estacao') await loadMqtt();
      state.timer = setInterval(refreshStation, 5000);
    } catch (error) {
      const message = error.message === 'admin_credentials_invalid' ? 'E-mail, senha ou permissão administrativa inválidos.' : error.message;
      showLogin(message || 'Não foi possível entrar. Tente novamente.', 'error');
    } finally { button.disabled = false; button.textContent = 'Entrar no painel'; }
  });
  $('#admin-logout').addEventListener('click', async () => {
    try { await api('/v1/admin/logout', {method:'POST', body:'{}'}); } catch (_) {}
    state.adminToken = ''; sessionStorage.removeItem('cirvalt-admin-token');
    showLogin('Sessão encerrada.');
  });
  function selectTab(name, focus = false) {
    $$('.rail-tab').forEach((tab) => {
      const selected = tab.dataset.tab === name;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
    $$('.view').forEach((view) => { view.hidden = view.dataset.view !== name; });
    history.replaceState(null, '', name === 'station' ? '#estacao' : '#visao');
    if (focus) $(`#panel-${name}`).focus();
    if (name === 'station' && !frame.hidden) { refreshStation(); loadMqtt(); }
  }
  $$('.rail-tab').forEach((tab, index, tabs) => {
    tab.addEventListener('click', () => selectTab(tab.dataset.tab));
    tab.addEventListener('keydown', (event) => {
      if (!['ArrowDown','ArrowUp','Home','End'].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (index + (event.key === 'ArrowDown' ? 1 : -1) + tabs.length) % tabs.length;
      tabs[next].focus(); tabs[next].click();
    });
  });

  function setSimpleStatus(ok, detail = '') {
    $('#health-value').textContent = ok ? 'Disponível' : 'Indisponível';
    $('#health-detail').textContent = detail || 'API e banco P01';
    $('#health-dot').className = `dot ${ok ? 'ok' : 'fail'}`;
    $('#api-state').innerHTML = `<span class="dot ${ok ? 'ok' : 'fail'}"></span>${ok ? 'Disponível' : 'Indisponível'}`;
    $('#db-state').textContent = ok ? 'Conectado' : 'Sem conexão';
    $('#db-state').className = `badge ${ok ? 'connected' : 'unavailable'}`;
  }
  async function refreshRanking() {
    try {
      const response = await api('/v1/ranking');
      $('#ranking-count').textContent = String(response.count ?? response.entries?.length ?? 0);
      const rows = $('#ranking-rows'); rows.replaceChildren();
      if (!response.entries?.length) {
        const tr = document.createElement('tr'); const td = document.createElement('td'); td.colSpan = 3;
        const empty = document.createElement('div'); empty.className = 'empty';
        const strong = document.createElement('strong'); strong.textContent = 'Sem participantes públicos';
        const copy = document.createElement('span'); copy.textContent = 'O ranking aparecerá após adesões válidas.';
        empty.append(strong, copy); td.append(empty); tr.append(td); rows.append(tr); return;
      }
      response.entries.forEach((entry, index) => {
        const tr = document.createElement('tr');
        [String(index + 1), entry.display_name, String(entry.points)].forEach((value) => { const td = document.createElement('td'); td.textContent = value; tr.append(td); });
        rows.append(tr);
      });
    } catch (_) { $('#ranking-count').textContent = '—'; }
  }
  function markConnection(id, kind, text) { setText(`#${id}`, text); statusLed(`#${id.replace('-state','-led')}`, kind); }
  function sensorReading(state) {
    const telemetry = state?.telemetry || {};
    const presence = telemetry.presence;
    setText('#presence-reading', presence === true ? 'Detectado' : presence === false ? 'Livre' : 'Sem leitura');
    const grams = telemetry.scale_g;
    setText('#weight-reading', typeof grams === 'number' && Number.isFinite(grams) ? `${grams.toFixed(1)} g` : grams === null ? 'Não integrado' : 'Sem leitura');
    const secondPir = telemetry.presence_2;
    setText('#ir2-reading', typeof secondPir === 'boolean' ? (secondPir ? 'Detectado' : 'Livre') : 'Não conectado');
    const capabilities = telemetry.capabilities || {};
    const processKnown = state?.process?.active === false;
    const processBusy = state?.process?.active === true;
    const mqttConnected = state?.mqtt?.connected === true;
    const commandsReady = processKnown && !processBusy && mqttConnected;
    setText('#output-availability', processBusy ? 'Ciclo em andamento · comandos bloqueados.' : !processKnown ? 'Estado do ciclo indisponível · comandos bloqueados.' : mqttConnected ? 'Estação em repouso · comandos liberados.' : 'Estação em repouso · aguardando conexão.');
    const hasTelemetry = !!state?.telemetry_received_at || Object.keys(telemetry).length > 0;
    setText('#sensor-message', !hasTelemetry ? 'Aguardando telemetria do ESP32.' : telemetry.scale_g === null ? 'HX711 não integrado.' : 'Leitura recebida · calibração física pendente.');
    const leds = state?.leds || {};
    for (const color of ['red','green']) {
      const active = typeof leds[color] === 'boolean';
      const node = $(`#led-${color}-indicator`); node.classList.toggle('on', leds[color] === true);
      setText(`#led-${color}-state`, active ? (leds[color] ? 'Aceso · estado reportado' : 'Apagado · estado reportado') : 'Sem confirmação do ESP32');
      const action = $(`[data-led-command="${color}"]`); action.disabled = !commandsReady;
      action.textContent = active && leds[color] ? 'Desligar' : 'Ligar';
    }
    for (const servo of ['door','tray']) {
      const item = telemetry.servos?.[servo];
      const angle = item && Number.isFinite(item.position_deg) ? item.position_deg : null;
      setText(`#servo-${servo}-value`, angle === null ? '—°' : `${angle}°`);
      setText(`#servo-${servo}-state`, angle === null ? 'Posição não reportada' : (item.confirmed ? 'Posição confirmada' : 'Posição comandada; sem confirmação'));
      if (angle !== null) {
      }
      const limits = telemetry.servo_limits_deg?.[servo];
      const enabled = capabilities.servo_control === true && telemetry.servo_limits_verified === true && Array.isArray(limits) && limits.length === 2 && commandsReady;
      const range = $(`#servo-${servo}-range`); range.disabled = !enabled;
      if (enabled) { range.min = limits[0]; range.max = limits[1]; range.value = angle ?? limits[0]; }
      $(`[data-servo="${servo}"]`).classList.toggle('ready', enabled);
      $(`[data-servo-command="${servo}"]`).disabled = !enabled;
    }
    $('#servo-lock').hidden = ['door','tray'].every((name) => !$(`#servo-${name}-range`).disabled);
    const servoLockMessage = processBusy
      ? '<strong>Comandos bloqueados.</strong> A estação está executando um ciclo.'
      : !processKnown
        ? '<strong>Comandos bloqueados.</strong> Estado do ciclo indisponível.'
        : !mqttConnected
          ? '<strong>Servos indisponíveis.</strong> Aguardando conexão MQTT.'
          : '<strong>Servos indisponíveis.</strong> Firmware sem controle ou limites físicos não confirmados.';
    $('#servo-lock').innerHTML = servoLockMessage;
  }
  async function refreshStation() {
    try {
      const data = await api('/v1/admin/station'); state.station = data;
      const coreOk = data.available === true;
      const stationState = data.state || {};
      const espOnline = stationState.availability?.state === 'online' || stationState.esp32 === 'online';
      const mqttOnline = data.mqtt?.connected === true;
      markConnection('notebook-state', coreOk ? 'online' : 'offline', coreOk ? 'CORE ativo' : 'CORE indisponível');
      markConnection('esp-state', espOnline ? 'online' : 'offline', espOnline ? 'Conectado' : 'Sem telemetria');
      markConnection('mqtt-state', mqttOnline ? 'online' : 'offline', mqttOnline ? 'Conectado' : data.mqtt?.configured ? 'Broker sem conexão' : 'Não configurado');
      setText('#core-summary', coreOk ? 'Ativo' : 'Indisponível');
      setText('#esp-summary', espOnline ? 'ESP32 conectado' : 'ESP32 sem telemetria');
      setText('#core-service-state', coreOk ? 'CORE ativo' : 'Indisponível');
      $('#core-service-state').className = `badge ${coreOk ? 'connected' : 'unavailable'}`;
      setText('#core-service-detail', espOnline ? 'Telemetria recebida do ESP32' : coreOk ? 'CORE conectado; aguardando telemetria do ESP32' : 'Aguardando heartbeat do CORE');
      $('#station-last-seen').textContent = fmtTime(stationState.telemetry_received_at || data.mqtt?.last_message_at);
      sensorReading({...stationState, mqtt:data.mqtt, process:data.process});
    } catch (_) {
      markConnection('notebook-state', 'offline', 'CORE indisponível');
      markConnection('esp-state', 'offline', 'Sem telemetria');
      markConnection('mqtt-state', 'offline', 'Sem conexão');
      setText('#core-summary', 'Indisponível'); setText('#esp-summary', 'ESP32 sem estado reportado');
      setText('#core-service-state', 'Indisponível'); $('#core-service-state').className = 'badge unavailable';
      setText('#core-service-detail', 'Aguardando heartbeat do CORE');
      setText('#station-last-seen', 'CORE sem sinal recebido pela API.');
      sensorReading({});
    }
  }
  async function loadMqtt() {
    try {
      const data = await api('/v1/admin/mqtt'); state.mqtt = data;
      if (data.configured) {
        $('#mqtt-host').value = data.host || ''; $('#mqtt-port').value = data.port || 8883;
        $('#mqtt-username').value = data.username || ''; $('#mqtt-tls').checked = data.tls === true || data.tls === 1;
        $('#mqtt-password').value = '';
        setText('#mqtt-saved-state', `Salvo · ${data.topic_prefix || 'P01'}`);
        $('#mqtt-saved-state').className = 'badge connected'; $('#mqtt-test').disabled = false;
        setText('#mqtt-feedback', data.password_configured ? 'Perfil salvo no banco CIRVALT. Senha protegida e não revelada.' : 'Perfil salvo no banco CIRVALT.');
      } else {
        setText('#mqtt-saved-state', 'Não configurado'); $('#mqtt-saved-state').className = 'badge unavailable'; $('#mqtt-test').disabled = true;
        setText('#mqtt-feedback', 'Defina o broker para o CORE iniciar a conexão.');
      }
    } catch (_) {
      setText('#mqtt-saved-state', 'CORE indisponível'); $('#mqtt-saved-state').className = 'badge unavailable'; $('#mqtt-test').disabled = true;
      setText('#mqtt-feedback', 'Não foi possível ler a configuração MQTT.');
    }
  }
  async function saveMqtt(event) {
    event.preventDefault();
    const button = $('#mqtt-save'); button.disabled = true; button.textContent = 'Salvando…';
    try {
      const result = await api('/v1/admin/mqtt', {method:'PUT', body:JSON.stringify({
        host:$('#mqtt-host').value.trim(), port:Number($('#mqtt-port').value), tls:$('#mqtt-tls').checked,
        username:$('#mqtt-username').value, password:$('#mqtt-password').value,
      })});
      $('#mqtt-password').value = ''; await loadMqtt(); await refreshStation();
      setText('#mqtt-feedback', result.saved ? 'Configuração salva. O CORE a receberá quando conectar.' : 'Não foi possível salvar.');
      toast('Configuração MQTT salva.');
    } catch (error) { setText('#mqtt-feedback', `Falha ao salvar: ${error.message}`); toast(`Falha ao salvar: ${error.message}`, true); }
    finally { button.disabled = false; button.textContent = 'Salvar configuração'; }
  }
  async function testMqtt() {
    const button = $('#mqtt-test'); button.disabled = true; button.textContent = 'Testando…';
    try { const result = await api('/v1/admin/mqtt/test', {method:'POST', body:'{}'}); setText('#mqtt-feedback', result.accepted ? 'Teste enviado ao CORE; aguardando resposta do broker.' : 'Teste não confirmado pelo CORE.'); toast(result.accepted ? 'Teste enviado ao CORE.' : 'Teste não confirmado.', !result.accepted); }
    catch (error) { setText('#mqtt-feedback', `Falha de teste: ${error.message}`); toast(`Falha de teste: ${error.message}`, true); }
    finally { button.disabled = false; button.textContent = 'Testar broker salvo'; await refreshStation(); }
  }
  async function setLed(color) {
    const button = $(`[data-led-command="${color}"]`);
    const current = state.station?.state?.leds?.[color];
    const target = current === true ? 'off' : 'on';
    button.disabled = true; button.textContent = 'Enviando…';
    try {
      await api('/v1/admin/led', {method:'POST', body:JSON.stringify({color, state:target})});
      toast(`Comando enviado ao LED ${color === 'red' ? 'vermelho' : 'verde'}.`);
      await refreshStation();
    } catch (error) { toast(`Comando não enviado: ${error.message}`, true); }
    finally { await refreshStation(); }
  }
  async function setServo(servo) {
    const button = $(`[data-servo-command="${servo}"]`); button.disabled = true; button.textContent = 'Enviando…';
    try {
      const angle = Number($(`#servo-${servo}-range`).value);
      await api('/v1/admin/servo', {method:'POST', body:JSON.stringify({servo, angle_deg:angle})});
      toast('Comando enviado; aguardando telemetria de posição.');
      await refreshStation();
    } catch (error) { toast(`Posição não aplicada: ${error.message}`, true); }
    finally { button.textContent = servo === 'door' ? 'Aplicar à porta' : 'Aplicar à bandeja'; await refreshStation(); }
  }
  async function refreshAll() { setSimpleStatus(true); try { await api('/healthz'); } catch (_) { setSimpleStatus(false, 'API ou banco indisponível'); } await Promise.all([refreshRanking(),refreshStation()]); }
  $('#mqtt-form').addEventListener('submit', saveMqtt); $('#mqtt-test').addEventListener('click', testMqtt);
  $$('[data-servo-command]').forEach((button) => button.addEventListener('click', () => setServo(button.dataset.servoCommand)));
  $$('[data-led-command]').forEach((button) => button.addEventListener('click', () => setLed(button.dataset.ledCommand)));
  $$('[data-refresh]').forEach((button) => button.addEventListener('click', refreshAll));
  ['door','tray'].forEach((servo) => $(`#servo-${servo}-range`).addEventListener('input', (event) => setText(`#servo-${servo}-value`, `${event.target.value}°`)));
  if (location.hash === '#estacao') selectTab('station'); else selectTab('overview');
  bootstrapAdmin();
})();
