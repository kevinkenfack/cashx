# CashX - Gestion de finance personelle

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](http://makeapullrequest.com)
[![Open Source Love](https://badges.frapsoft.com/os/v1/open-source.svg?v=103)](https://github.com/ellerbrock/open-source-badges/)

<p align="center">
  <img src="public/logo.png" alt="CashX Logo" width="200"/>
</p>

CashX est une application web open source de gestion de budget et de suivi des dépenses personnelles. Suivez vos finances en temps réel, catégorisez vos dépenses et atteignez vos objectifs financiers avec une interface moderne et intuitive.

![cashx](/public/opengraph-image.png)

## ✨ Fonctionnalités

- 📊 Tableau de bord complet avec statistiques financières
- 💰 Suivi des revenus et dépenses par catégorie
- 🎯 Définition d'objectifs d'épargne
- 📱 Interface responsive adaptée à tous les écrans
- 🔒 Authentification sécurisée avec Supabase
- 🌐 Application Progressive Web App (PWA) - Installez-la sur votre appareil
- 📱 Application mobile avec Capacitor (iOS & Android)
- 🎨 Thème sombre/clair

## 🚀 Démarrage rapide

### Prérequis

- Node.js 16+ et npm 8+
- Compte Supabase (gratuit)

### Installation

1. **Cloner le dépôt**
   ```bash
   git clone https://github.com/kevinkenfack/cashx.git
   cd cashx
   ```

2. **Installer les dépendances**
   ```bash
   pnpm install
   ```

3. **Configurer les variables d'environnement**
   Créez un fichier `.env` à la racine du projet avec les variables suivantes :
   ```env
   VITE_SUPABASE_URL=votre_url_supabase
   VITE_SUPABASE_ANON_KEY=votre_anon_key_supabase
   SUPABASE_SERVICE_ROLE_KEY=
   VITE_SUPABASE_PROJECT_ID=
   ```

4. **Démarrer l'application en mode développement**
   ```bash
   pnpm dev
   ```

5. **Construire pour la production**
   ```bash
   pnpm vite build
   ```

## 📱 Application mobile

CashX peut être compilé en application mobile native avec Capacitor :

```bash
# Installer Capacitor si ce n'est pas déjà fait
pnpm install @capacitor/core @capacitor/cli

# Ajouter les plateformes
npx cap add android
npx cap add ios

# Construire et lancer sur un appareil
npx cap open android  # ou ios
```

## 🛠 Technologies utilisées

- ⚡ [Vite](https://vitejs.dev/) - Outil de build ultra-rapide
- ⚛️ [React 18](https://reactjs.org/) - Bibliothèque JavaScript pour les interfaces utilisateur
- 🎨 [shadcn/ui](https://ui.shadcn.com/) - Composants UI accessibles et personnalisables
- 🎨 [Tailwind CSS](https://tailwindcss.com/) - Framework CSS utilitaire
- 🔥 [Supabase](https://supabase.com/) - Backend as a Service avec base de données temps réel
- 📦 [TypeScript](https://www.typescriptlang.org/) - JavaScript typé
- 📱 [Capacitor](https://capacitorjs.com/) - Exécution d'applications web sur mobile
- 🔄 [React Query](https://tanstack.com/query) - Gestion des données côté client
- 📅 [date-fns](https://date-fns.org/) - Manipulation des dates
- 📊 [Recharts](https://recharts.org/) - Bibliothèque de graphiques

## 📄 Licence

Ce projet est sous licence MIT - voir le fichier [LICENSE](LICENSE) pour plus de détails.

## 🤝 Contribuer

Les contributions sont les bienvenues ! Voici comment vous pouvez contribuer :

1. Forkez le projet
2. Créez votre branche de fonctionnalité (`git checkout -b feature/AmazingFeature`)
3. Committez vos changements (`git commit -m 'Add some AmazingFeature'`)
4. Poussez vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrez une Pull Request

## 🙌 Remerciements

- [shadcn/ui](https://ui.shadcn.com/) pour les incroyables composants
- [Supabase](https://supabase.com/) pour le backend
- Tous les contributeurs qui ont aidé à améliorer ce projet

---

<p align="center">
  Fait avec ❤️ pour une meilleure gestion financière
</p>
