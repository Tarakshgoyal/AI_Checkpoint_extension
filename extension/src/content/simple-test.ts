console.log('🚀 AI Checkpoint Extension loaded on:', window.location.href);

// Create test button immediately
const btn = document.createElement('button');
btn.innerHTML = '📌 EXTENSION LOADED';
btn.style.cssText = `
  position: fixed !important;
  top: 10px !important;
  right: 10px !important;
  z-index: 999999 !important;
  background: #ff0000 !important;
  color: white !important;
  padding: 10px !important;
  border: none !important;
  border-radius: 5px !important;
  font-size: 14px !important;
  cursor: pointer !important;
`;

btn.onclick = () => {
  alert('Extension is working! URL: ' + window.location.href);
};

document.body.appendChild(btn);

// Also try after page loads
document.addEventListener('DOMContentLoaded', () => {
  console.log('🎯 DOM loaded, adding another test button');
  const btn2 = document.createElement('div');
  btn2.innerHTML = 'EXTENSION ACTIVE';
  btn2.style.cssText = `
    position: fixed !important;
    top: 60px !important;
    right: 10px !important;
    z-index: 999999 !important;
    background: #00ff00 !important;
    color: black !important;
    padding: 5px !important;
    border-radius: 3px !important;
  `;
  document.body.appendChild(btn2);
});