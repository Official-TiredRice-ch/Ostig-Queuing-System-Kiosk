// Suppress specific React Native Web deprecation warnings
// This is a workaround until the libraries update

const originalWarn = console.warn;

console.warn = function(...args) {
  // Suppress pointer events deprecation warning
  if (
    args[0] && 
    typeof args[0] === 'string' && 
    args[0].includes('props.pointerEvents is deprecated')
  ) {
    return; // Suppress this specific warning
  }
  
  // Suppress shadow props deprecation warning (already fixed in code, but just in case)
  if (
    args[0] && 
    typeof args[0] === 'string' && 
    args[0].includes('shadow*')
  ) {
    return; // Suppress this specific warning
  }
  
  // Suppress "missing default export" warnings for style files
  // Style files are not React components and don't need default exports
  if (
    args[0] && 
    typeof args[0] === 'string' && 
    (args[0].includes('Route "./src/styles/') || 
     args[0].includes('is missing the required default export'))
  ) {
    return; // Suppress style file route warnings
  }
  
  // Allow all other warnings through
  originalWarn.apply(console, args);
};

// Log that suppression is active
console.log('✅ Deprecation warnings suppressed');
