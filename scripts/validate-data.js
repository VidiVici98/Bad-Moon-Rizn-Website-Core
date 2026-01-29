#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

console.log('\n📋 Validating Data Files...\n');

try {
  const colors = JSON.parse(fs.readFileSync('./data/colors.json', 'utf8'));
  console.log('✓ colors.json is valid (' + colors.colors.length + ' colors)');
  
  const designs = JSON.parse(fs.readFileSync('./data/designs.json', 'utf8'));
  console.log('✓ designs.json is valid (' + designs.designs.length + ' designs)');
  
  const inventory = JSON.parse(fs.readFileSync('./data/inventory.json', 'utf8'));
  console.log('✓ inventory.json is valid');
  
  const productTypes = JSON.parse(fs.readFileSync('./data/product-types.json', 'utf8'));
  console.log('✓ product-types.json is valid (' + productTypes.productTypes.length + ' types)');
  
  const catalogInventory = JSON.parse(fs.readFileSync('./data/catalog-inventory.json', 'utf8'));
  console.log('✓ catalog-inventory.json is valid (' + catalogInventory.designs.length + ' designs)');
  
  console.log('\n✓ All data files are valid!\n');
} catch (error) {
  console.error('\n✗ Validation failed:');
  console.error('  ' + error.message + '\n');
  process.exit(1);
}
