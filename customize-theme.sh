#!/bin/bash

# =====================================================
# Bad Moon Rizn - Theme Customization Script
# =====================================================

set -e

# Color codes
BLUE='\033[0;34m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

print_info() {
    echo -e "${BLUE}ℹ ${NC}$1"
}

print_success() {
    echo -e "${GREEN}✓ ${NC}$1"
}

print_header() {
    echo ""
    echo -e "${BLUE}================================================${NC}"
    echo -e "${BLUE}  $1${NC}"
    echo -e "${BLUE}================================================${NC}"
    echo ""
}

# Backup current styles
backup_styles() {
    BACKUP_DIR="backups/styles-$(date +%Y%m%d-%H%M%S)"
    mkdir -p "$BACKUP_DIR"
    cp assets/css/styles.css "$BACKUP_DIR/"
    print_success "Backed up to $BACKUP_DIR"
}

# Apply theme
apply_theme() {
    local THEME=$1
    local CSS_FILE="assets/css/styles.css"
    
    case $THEME in
        "ocean")
            print_info "Applying Ocean theme..."
            sed -i 's/--primary-color: #3b82f6/--primary-color: #0ea5e9/g' "$CSS_FILE"
            sed -i 's/--secondary-color: #10b981/--secondary-color: #06b6d4/g' "$CSS_FILE"
            sed -i 's/--accent-purple: #8b5cf6/--accent-purple: #6366f1/g' "$CSS_FILE"
            ;;
        "forest")
            print_info "Applying Forest theme..."
            sed -i 's/--primary-color: #3b82f6/--primary-color: #10b981/g' "$CSS_FILE"
            sed -i 's/--secondary-color: #10b981/--secondary-color: #059669/g' "$CSS_FILE"
            sed -i 's/--accent-purple: #8b5cf6/--accent-purple: #84cc16/g' "$CSS_FILE"
            ;;
        "sunset")
            print_info "Applying Sunset theme..."
            sed -i 's/--primary-color: #3b82f6/--primary-color: #f97316/g' "$CSS_FILE"
            sed -i 's/--secondary-color: #10b981/--secondary-color: #ec4899/g' "$CSS_FILE"
            sed -i 's/--accent-purple: #8b5cf6/--accent-purple: #f59e0b/g' "$CSS_FILE"
            ;;
        "purple")
            print_info "Applying Purple theme..."
            sed -i 's/--primary-color: #3b82f6/--primary-color: #8b5cf6/g' "$CSS_FILE"
            sed -i 's/--secondary-color: #10b981/--secondary-color: #a855f7/g' "$CSS_FILE"
            sed -i 's/--accent-purple: #8b5cf6/--accent-purple: #c026d3/g' "$CSS_FILE"
            ;;
        "default")
            print_info "Restoring default theme..."
            sed -i 's/--primary-color: .*/--primary-color: #3b82f6;/g' "$CSS_FILE"
            sed -i 's/--secondary-color: .*/--secondary-color: #10b981;/g' "$CSS_FILE"
            sed -i 's/--accent-purple: .*/--accent-purple: #8b5cf6;/g' "$CSS_FILE"
            ;;
        *)
            echo "Unknown theme: $THEME"
            exit 1
            ;;
    esac
    
    print_success "Theme applied successfully!"
}

# Custom colors
custom_colors() {
    print_header "Custom Color Configuration"
    
    local CSS_FILE="assets/css/styles.css"
    
    read -p "Enter primary color (hex, e.g., #3b82f6): " PRIMARY
    if [ ! -z "$PRIMARY" ]; then
        sed -i "s/--primary-color: .*/--primary-color: $PRIMARY;/g" "$CSS_FILE"
        print_success "Primary color updated"
    fi
    
    read -p "Enter secondary color (hex, e.g., #10b981): " SECONDARY
    if [ ! -z "$SECONDARY" ]; then
        sed -i "s/--secondary-color: .*/--secondary-color: $SECONDARY;/g" "$CSS_FILE"
        print_success "Secondary color updated"
    fi
    
    read -p "Enter accent color (hex, e.g., #8b5cf6): " ACCENT
    if [ ! -z "$ACCENT" ]; then
        sed -i "s/--accent-purple: .*/--accent-purple: $ACCENT;/g" "$CSS_FILE"
        print_success "Accent color updated"
    fi
}

# Main menu
main() {
    clear
    print_header "Bad Moon Rizn - Theme Customization"
    
    echo "Choose an option:"
    echo "  1) Apply Ocean theme (Blue/Cyan)"
    echo "  2) Apply Forest theme (Green)"
    echo "  3) Apply Sunset theme (Orange/Pink)"
    echo "  4) Apply Purple theme"
    echo "  5) Restore default theme"
    echo "  6) Custom colors"
    echo "  7) Exit"
    echo ""
    read -p "Choice [1-7]: " CHOICE
    
    case $CHOICE in
        1)
            backup_styles
            apply_theme "ocean"
            ;;
        2)
            backup_styles
            apply_theme "forest"
            ;;
        3)
            backup_styles
            apply_theme "sunset"
            ;;
        4)
            backup_styles
            apply_theme "purple"
            ;;
        5)
            backup_styles
            apply_theme "default"
            ;;
        6)
            backup_styles
            custom_colors
            ;;
        7)
            print_info "Goodbye!"
            exit 0
            ;;
        *)
            echo "Invalid choice"
            exit 1
            ;;
    esac
    
    echo ""
    print_info "Restart the server to see changes"
    print_info "View at: http://localhost:3030"
}

main "$@"
