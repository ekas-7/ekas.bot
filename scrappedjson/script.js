(function(){
  // Grab all message text nodes
  const messageNodes = document.querySelectorAll('div[dir="auto"]');

  const messages = [];
  messageNodes.forEach(node => {
    const text = node.innerText.trim();
    if (!text) return;

    // Figure out sender: check if parent is aligned to the right (outgoing message)
    let sender = 'other';
    let bubble = node.closest('div[role="presentation"]');
    if (bubble) {
      const style = window.getComputedStyle(bubble);
      if (style.textAlign === 'right' || style.justifyContent.includes('flex-end')) {
        sender = 'me';
      }
    }

    messages.push({
      sender,
      text
    });
  });

  // Save as JSON
  const blob = new Blob([JSON.stringify(messages, null, 2)], {type:'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `instagram_dm_${new Date().toISOString().replace(/[:.]/g,'')}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);

  console.log("Scraped", messages.length, "messages");
})();
