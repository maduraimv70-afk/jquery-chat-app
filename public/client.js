$(function(){
  const socket = io();
  const $messages = $('#messages');
  const $text = $('#text');
  const $send = $('#send');
  const $username = $('#username');
  const $status = $('#status');

  function renderMessage(msg) {
    const when = new Date(msg.ts);
    const meta = `${msg.user || 'Anonymous'} • ${when.toLocaleTimeString()}`;
    const $wrap = $('<div>');
    const $meta = $('<div>').addClass('meta').text(meta);
    const $body = $('<div>').addClass('msg').text(msg.text);

    // decide class
    const localName = $username.val().trim() || 'Anonymous';
    if (msg.user === localName) $body.addClass('me');
    else $body.addClass('other');

    $wrap.append($meta).append($body);
    $messages.append($wrap);
    $messages.scrollTop($messages[0].scrollHeight);
  }

  // connection status
  socket.on('connect', () => { $status.text('Connect Venkatesh'); });
  socket.on('disconnect', () => { $status.text('Disconnected'); });

  // history (array of messages)
  socket.on('history', (arr) => {
    $messages.empty();
    arr.forEach(renderMessage);
  });

  // incoming messages
  socket.on('chat message', (msg) => {
    renderMessage(msg);
  });

  function sendMessage() {
    const text = $text.val().trim();
    if (!text) return;
    const user = $username.val().trim() || 'Anonymous';
    const msg = { user, text, ts: Date.now() };
    socket.emit('chat message', msg);
    $text.val('');
  }

  $send.on('click', sendMessage);
  $text.on('keypress', function(e){ if (e.which === 13) sendMessage(); });
});
