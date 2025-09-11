(async () => {
  function sleep(ms) {
    return new Promise(r => setTimeout(r, ms));
  }
  
  const messages = [];
  
  // Auto-scroll to load all messages
  console.log("Starting to scroll and load messages...");
  let lastHeight = 0;
  let scrollAttempts = 0;
  const maxScrollAttempts = 50; // Prevent infinite loops
  
  while (scrollAttempts < maxScrollAttempts) {
    window.scrollTo(0, 0);
    await sleep(2000); // Increased delay for better loading
    
    let newHeight = document.body.scrollHeight;
    if (newHeight === lastHeight) {
      console.log("Reached top of chat history");
      break;
    }
    
    lastHeight = newHeight;
    scrollAttempts++;
    console.log(`Scroll attempt ${scrollAttempts}, height: ${newHeight}`);
  }
  
  console.log("Finished scrolling, now extracting messages...");
  
  // More comprehensive selector for message text
  const textSelectors = [
    'div[dir="auto"]',
    'div[dir="ltr"]', 
    'div[dir="rtl"]',
    'span[dir="auto"]',
    'span[dir="ltr"]',
    'span[dir="rtl"]'
  ];
  
  const allTextElements = [];
  textSelectors.forEach(selector => {
    const elements = document.querySelectorAll(selector);
    allTextElements.push(...elements);
  });
  
  console.log(`Found ${allTextElements.length} potential text elements`);
  
  allTextElements.forEach((textEl, index) => {
    const text = textEl.innerText?.trim();
    if (!text || text.length < 1) return;
    
    // Skip system messages, timestamps, and UI elements
    if (text.match(/^\d{1,2}:\d{2}$|^(AM|PM)$|^Yesterday$|^Today$|^\d+[mh]$|^Delivered$|^Seen$|^Active now$/i)) {
      return;
    }
    
    // Find the message container by traversing up the DOM
    let messageContainer = textEl;
    let attempts = 0;
    const maxAttempts = 10;
    
    // Look for containers that likely represent message bubbles
    while (messageContainer && attempts < maxAttempts) {
      const classes = messageContainer.className || '';
      
      // Check for your specific class patterns
      if (classes.includes('x126k92a x18lvrbx')) {
        // This appears to be "other" messages based on your example
        const messageData = {
          sender: "other",
          text: text,
          timestamp: new Date().toISOString(),
          classes: classes
        };
        
        // Avoid duplicates
        if (!messages.some(msg => msg.text === text && msg.sender === messageData.sender)) {
          messages.push(messageData);
        }
        return;
      }
      
      if (classes.includes('x126k92a xyk4ms5')) {
        // This appears to be "me" messages based on your example
        const messageData = {
          sender: "me",
          text: text,
          timestamp: new Date().toISOString(),
          classes: classes
        };
        
        // Avoid duplicates
        if (!messages.some(msg => msg.text === text && msg.sender === messageData.sender)) {
          messages.push(messageData);
        }
        return;
      }
      
      messageContainer = messageContainer.parentElement;
      attempts++;
    }
    
    // Fallback: Try to determine sender by position/styling
    let currentEl = textEl;
    for (let i = 0; i < 8; i++) {
      if (!currentEl.parentElement) break;
      currentEl = currentEl.parentElement;
      
      const style = window.getComputedStyle(currentEl);
      const classes = currentEl.className || '';
      
      // Check if element is positioned to the right (likely "me")
      const isRightAligned = style.marginLeft === 'auto' || 
                           style.alignSelf === 'flex-end' ||
                           style.justifySelf === 'end' ||
                           classes.includes('x1n2onr6') ||
                           classes.includes('x1ja2u2z');
      
      // Check background colors as secondary indicator
      const bgColor = style.backgroundColor;
      const isMyMessage = bgColor && (
        bgColor.includes('rgb(0, 132, 255)') || // Blue
        bgColor.includes('rgb(55, 151, 240)') ||
        bgColor.includes('rgb(24, 119, 242)') ||
        isRightAligned
      );
      
      if (isMyMessage || bgColor.includes('rgb(239, 239, 239)') || bgColor !== 'rgba(0, 0, 0, 0)') {
        const sender = isMyMessage ? "me" : "other";
        const messageData = {
          sender: sender,
          text: text,
          timestamp: new Date().toISOString(),
          classes: classes,
          bgColor: bgColor
        };
        
        // Avoid duplicates
        if (!messages.some(msg => msg.text === text && Math.abs(messages.indexOf(msg) - index) < 3)) {
          messages.push(messageData);
        }
        break;
      }
    }
  });
  
  // Sort messages by DOM order (approximate chronological order)
  messages.sort((a, b) => {
    // If timestamps are different, sort by timestamp
    if (a.timestamp !== b.timestamp) {
      return new Date(a.timestamp) - new Date(b.timestamp);
    }
    return 0;
  });
  
  // Remove exact duplicates
  const uniqueMessages = [];
  const seenTexts = new Set();
  
  messages.forEach(msg => {
    const key = `${msg.sender}:${msg.text}`;
    if (!seenTexts.has(key)) {
      seenTexts.add(key);
      uniqueMessages.push({
        sender: msg.sender,
        text: msg.text,
        timestamp: msg.timestamp
      });
    }
  });
  
  console.log(`Extracted ${uniqueMessages.length} unique messages`);
  console.log("Sample messages:", uniqueMessages.slice(0, 5));
  
  // Download JSON
  const blob = new Blob([JSON.stringify(uniqueMessages, null, 2)], { 
    type: "application/json" 
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `instagram_chat_${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
  
  console.log("Chat export completed!");
  return uniqueMessages;
})();