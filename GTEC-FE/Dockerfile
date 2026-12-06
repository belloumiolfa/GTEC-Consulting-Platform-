# Étape 1 : Build de l'application Angular
FROM node:20 AS build
WORKDIR /app
COPY package*.json ./
RUN npm install --legacy-peer-deps
COPY . .
# On s'assure que le build génère bien les dossiers
RUN npm run build -- --configuration=production

# Étape 2 : Serveur Nginx pour la production
FROM nginx:stable-alpine

# On vide le répertoire par défaut
RUN rm -rf /usr/share/nginx/html/*

# ✅ CORRECTION : On copie le REPERTOIRE entier sans le '*' 
# Cela préserve les sous-dossiers comme assets/fonts/ et assets/images/
COPY --from=build /app/dist/eduport/browser /usr/share/nginx/html

# Optionnel : Si vous avez un fichier nginx.conf personnalisé pour gérer le routage Angular
# COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
