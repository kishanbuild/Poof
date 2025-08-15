#!/bin/bash

# Deployment validation script for VibeRoom Chat App
echo "🔍 Validating deployment configuration..."

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Validation results
ERRORS=0
WARNINGS=0

validate_url() {
    local url=$1
    local name=$2
    
    if [[ $url =~ ^https?://.*$ ]] || [[ $url =~ ^wss?://.*$ ]]; then
        if [[ $url == *"your-"* ]] || [[ $url == *"localhost"* ]]; then
            echo -e "${YELLOW}⚠️  $name: $url (needs to be updated)${NC}"
            ((WARNINGS++))
        else
            echo -e "${GREEN}✅ $name: $url${NC}"
        fi
    else
        echo -e "${RED}❌ $name: Invalid URL format${NC}"
        ((ERRORS++))
    fi
}

validate_env() {
    local var_name=$1
    local var_value=$2
    local required=$3
    
    if [ -z "$var_value" ]; then
        if [ "$required" = "true" ]; then
            echo -e "${RED}❌ $var_name: Not set (required)${NC}"
            ((ERRORS++))
        else
            echo -e "${YELLOW}⚠️  $var_name: Not set (optional)${NC}"
            ((WARNINGS++))
        fi
    else
        echo -e "${GREEN}✅ $var_name: Set${NC}"
    fi
}

echo -e "\n${BLUE}📋 Frontend Environment Variables:${NC}"
validate_env "NEXT_PUBLIC_WS_URL" "$NEXT_PUBLIC_WS_URL" "true"
validate_env "NEXT_PUBLIC_APP_URL" "$NEXT_PUBLIC_APP_URL" "true"

if [ -n "$NEXT_PUBLIC_WS_URL" ]; then
    validate_url "$NEXT_PUBLIC_WS_URL" "WebSocket URL"
fi

if [ -n "$NEXT_PUBLIC_APP_URL" ]; then
    validate_url "$NEXT_PUBLIC_APP_URL" "App URL"  
fi

echo -e "\n${BLUE}🔧 WebSocket Server Configuration:${NC}"
validate_env "WS_PORT" "${WS_PORT:-10000}" "false"
validate_env "NODE_ENV" "${NODE_ENV:-production}" "false"
validate_env "PERSIST_CHAT" "${PERSIST_CHAT:-false}" "false"
validate_env "CORS_ORIGINS" "$CORS_ORIGINS" "true"

if [ "$PERSIST_CHAT" = "true" ]; then
    echo -e "\n${BLUE}🗄️  Database Configuration (PERSIST_CHAT=true):${NC}"
    validate_env "DATABASE_URL" "$DATABASE_URL" "true"
fi

echo -e "\n${BLUE}📁 Required Files Check:${NC}"
files=("package.json" "next.config.js" "vercel.json" "server.ws.ts" "DEPLOYMENT.md")
for file in "${files[@]}"; do
    if [ -f "$file" ]; then
        echo -e "${GREEN}✅ $file exists${NC}"
    else
        echo -e "${RED}❌ $file missing${NC}"
        ((ERRORS++))
    fi
done

echo -e "\n${BLUE}🏗️  Build Test:${NC}"
if command -v bun &> /dev/null; then
    echo "Testing build with bun..."
    if bun run build --dry-run 2>/dev/null || [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ Build configuration valid${NC}"
    else
        echo -e "${YELLOW}⚠️  Build test could not be completed${NC}"
        ((WARNINGS++))
    fi
elif command -v npm &> /dev/null; then
    echo "Testing build with npm..."
    if npm run build --dry-run 2>/dev/null || [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ Build configuration valid${NC}"
    else
        echo -e "${YELLOW}⚠️  Build test could not be completed${NC}"
        ((WARNINGS++))
    fi
fi

echo -e "\n${BLUE}📊 Validation Summary:${NC}"
if [ $ERRORS -eq 0 ] && [ $WARNINGS -eq 0 ]; then
    echo -e "${GREEN}🎉 All checks passed! Ready for deployment.${NC}"
    exit 0
elif [ $ERRORS -eq 0 ]; then
    echo -e "${YELLOW}⚠️  $WARNINGS warning(s) found. Review and deploy when ready.${NC}"
    exit 0
else
    echo -e "${RED}❌ $ERRORS error(s) found. Please fix before deploying.${NC}"
    if [ $WARNINGS -gt 0 ]; then
        echo -e "${YELLOW}⚠️  $WARNINGS warning(s) also found.${NC}"
    fi
    echo -e "\n${BLUE}💡 Next steps:${NC}"
    echo "1. Review .env.template for required variables"
    echo "2. Update placeholder URLs with actual deployment URLs" 
    echo "3. Run this script again to re-validate"
    echo "4. See DEPLOYMENT.md for detailed instructions"
    exit 1
fi
