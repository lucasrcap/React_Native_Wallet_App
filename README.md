Projeto utilizando React Native e Expo, que mostra uma aplicação de "carteira virtual", com gerenciamento de gastos e investimentos, utilizando Firebase para salvar os dados do usuário.

## Para rodar localmente

1. Crie seu projeto no Firebase Console:  
   [https://console.firebase.google.com](https://console.firebase.google.com)

2. Copie os arquivos de exemplo

   # No CMD (Windows):

   copy src\environments\environment.example.ts src\environments\environment.ts
   copy src\environments\environment.example.ts src\environments\environment.prod.ts

Se você usa Git Bash, PowerShell ou Linux/Mac, use este comando:

cp src/environments/environment.example.ts src/environments/environment.ts
cp src/environments/environment.example.ts src/environments/environment.prod.ts

Depois edite os arquivos src/environments/environment.ts (desenvolvimento) e environment.prod.ts (produção) com suas próprias chaves do Firebase.

npm install
npx expo start

## Para rodar no celular

Com o uso do aplicativo Expo Go, é possível ler o QR Code gerado através do comando "npx expo start" e rodar o app remotamente.

Caso o QR Code não funcione, existe também o comando "npx expo start --tunnel ngrok", que cria um deploy temporário da aplicação e fecha quando o usuário sai da página.