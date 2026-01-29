#!/usr/bin/env node
const fs = require('fs');

// eslint-disable-next-line no-console
console.log('\n📋 Validating Data Files...\n');

try {
  const colors = JSON.parse(fs.readFileSync('./data/colors.json', 'utf8'));
  // eslint-disable-next-line no-console
  console.log('✓ colors.json is valid (' + colors.colors.length + ' colors)');

  const designs = JSON.parse(fs.readFileSync('./data/designs.json', 'utf8'));
  // eslint-disable-next-line no-console
  console.log('✓ designs.json is valid (' + designs.designs.length + ' designs)');

  JSON.parse(fs.readFileSync('./data/inventory.json', 'utf8'));
  // eslint-disable-next-line no-console
  console.log('✓ inventory.json is valid');

  const productTypes = JSON.parse(fs.readFileSync('./data/product-types.json', 'utf8'));
  // eslint-disable-next-line no-console
  console.log('✓ product-types.json is valid (' + productTypes.productTypes.length + ' types)');

  const catalogInventory = JSON.parse(fs.readFileSync('./data/catalog-inventory.json', 'utf8'));
  // eslint-disable-next-line no-console
  console.log(
    '✓ catalog-inventory.json is valid (' + catalogInventory.designs.length + ' designs)'
  );

  // eslint-disable-next-line no-console
  console.log('\n✓ All data files are valid!\n');
} catch (error) {
  // eslint-disable-next-line no-console
  console.error('\n✗ Validation failed:');
  // eslint-disable-next-line no-console
  console.error('  ' + error.message + '\n');
  process.exit(1);
}
