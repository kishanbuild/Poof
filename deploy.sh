#!/bin/bash

# Production deployment script for VibeRoom App
echo "🚀 Starting production deployment..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if required tools are installed
check_dependency() {
    if ! command -v $1 &> /dev/null; then
        echo -e "${RED}❌ $1 is not installed${NC}"
        return 1
    else
        echo -e "${GREEN}✅ $1 is available${NC}"
        return 0
    fi
}

echo "📋 Checking dependencies..."
check_dependency "bun" || check_dependency "npm" || { echo -e "${RED}❌ Neither bun nor npm found${NC}"; exit 1; }
check_dependency "git" || { echo -e "${RED}❌ Git not found${NC}"; exit 1; }

# Build the application
echo -e "\n🏗️  Building application..."
if command -v bun &> /dev/null; then
    bun run build
else
    npm run build
fi

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Build failed${NC}"
    exit 1
else
    echo -e "${GREEN}✅ Build successful${NC}"
fi

# Check if environment variables are set for production
echo -e "\n🔧 Checking production environment variables..."
if [ -f ".env.production" ]; then
    echo -e "${GREEN}✅ .env.production found${NC}"
    source .env.production
else
    echo -e "${YELLOW}⚠️  .env.production not found - using defaults${NC}"
fi

# Validate WebSocket URL
if [ -z "$NEXT_PUBLIC_WS_URL" ]; then
    echo -e "${YELLOW}⚠️  NEXT_PUBLIC_WS_URL not set - will use localhost${NC}"
else
    echo -e "${GREEN}✅ WebSocket URL: $NEXT_PUBLIC_WS_URL${NC}"
fi

# Deploy to Vercel if vercel CLI is available
if command -v vercel &> /dev/null; then
    echo -e "\n🌐 Deploying to Vercel..."
    echo -e "${YELLOW}💡 Run 'vercel --prod' to deploy to production${NC}"
    echo -e "${YELLOW}💡 Or run this script with 'auto-deploy' flag: ./deploy.sh auto-deploy${NC}"
    
    if [ "$1" = "auto-deploy" ]; then
        vercel --prod
        if [ $? -eq 0 ]; then
            echo -e "${GREEN}✅ Frontend deployed to Vercel${NC}"
        else
            echo -e "${RED}❌ Vercel deployment failed${NC}"
        fi
    fi
else
    echo -e "${YELLOW}⚠️  Vercel CLI not found - skipping auto-deploy${NC}"
    echo -e "${YELLOW}💡 Install with: npm i -g vercel${NC}"
fi

echo -e "\n📋 Deployment Checklist:"
echo -e "[ ] WebSocket server deployed to Render"
echo -e "[ ] Frontend deployed to Vercel" 
echo -e "[ ] Environment variables configured"
echo -e "[ ] CORS origins updated"
echo -e "[ ] Custom domains configured (optional)"
echo -e "[ ] End-to-end testing completed"

echo -e "\n📚 Next Steps:"
echo -e "1. Deploy WebSocket server to Render using render.yaml"
echo -e "2. Update NEXT_PUBLIC_WS_URL with your Render WebSocket URL"
echo -e "3. Deploy frontend to Vercel"
echo -e "4. Update CORS_ORIGINS on Render with your Vercel domain"
echo -e "5. Test the complete application"

echo -e "\n${GREEN}🎉 Local build completed successfully!${NC}"
echo -e "📖 See DEPLOYMENT.md for detailed deployment instructions"
