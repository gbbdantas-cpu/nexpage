import type { Dict } from './en'

export const frCA: Dict = {
  meta: {
    title: 'NexPage | Studio de design et de développement Web',
    description: 'NexPage est un studio numérique indépendant. Nous concevons et développons des sites Web modernes, fonctionnels et professionnels pour les entreprises.',
  },
  nav: { home: 'Accueil', about: 'À propos', services: 'Services', projects: 'Projets', contact: 'Contact' },
  ui: { skip: 'Aller au contenu', main: 'Principale', footer: 'Pied de page', open: 'Ouvrir le menu', close: 'Fermer le menu', language: 'Langue' },
  hero: {
    label: 'Studio numérique indépendant',
    title: ['Nous concevons.', 'Nous développons.'],
    text: 'NexPage crée des sites Web modernes, fonctionnels et professionnels pour les entreprises.',
    projects: 'Voir les projets',
    contact: 'Nous joindre',
  },
  about: {
    title: 'Un seul studio pour tout le site.',
    lead: 'NexPage est un studio numérique axé sur la conception de sites Web, le développement et les expériences en ligne.',
    text: 'Ici, le design et le développement avancent ensemble. Le site que vous approuvez est donc celui qui est mis en ligne : facile à lire, rapide à ouvrir et simple à utiliser sur tous les écrans.',
  },
  services: {
    title: 'Services',
    items: {
      design: { name: 'Design Web', text: 'Des mises en page claires et originales, pensées pour votre entreprise et les gens que vous voulez joindre.' },
      development: { name: 'Développement Web', text: 'Des sites rapides et accessibles, au code soigné, pour tous les écrans.' },
      ecommerce: { name: 'Commerce en ligne', text: 'Des boutiques aux pages de produit simples, où il est facile de conclure un achat.' },
      hosting: { name: 'Hébergement et entretien', text: 'Mise en ligne, mises à jour et soutien pour garder votre site en ligne et à jour.' },
    },
  },
  projects: {
    title: 'Projets',
    empty: 'Projets à venir.',
    emptyText: 'Les nouveaux sites seront présentés ici dès leur mise en ligne.',
    visit: 'Visiter le site',
    shot: 'Capture d’écran du site {name}',
    newTab: 's’ouvre dans un nouvel onglet',
  },
  contact: {
    title: 'Travaillons ensemble.',
    intro: 'Dites-nous ce que vous préparez. Nous vous répondrons par courriel avec des questions ou une soumission.',
    name: 'Nom', email: 'Courriel', service: 'Service', message: 'À propos du projet',
    start: 'Écrivez-nous',
    choose: 'Choisissez un service',
    other: 'Autre demande',
    submit: 'Envoyer la demande',
    sending: 'Envoi en cours…',
    copy: 'Copier la demande',
    how: {
      send: 'Votre demande est transmise à notre service de formulaires. Cette page la confirme seulement une fois qu’elle est acceptée.',
      mail: 'Le bouton ouvre votre application de courriel avec la demande déjà rédigée. Rien n’est envoyé tant que vous n’appuyez pas sur Envoyer.',
      none: 'Ce formulaire n’est pas encore relié à une boîte de réception et ne peut donc rien envoyer. Vous pouvez rédiger votre demande et la copier.',
    },
    status: {
      sent: 'Votre demande a été acceptée. Nous répondrons à {email}.',
      opened: 'Votre application de courriel devrait être ouverte avec la demande. Appuyez sur Envoyer pour la transmettre. Si rien ne s’est ouvert, copiez la demande.',
      failed: 'Votre demande n’a pas été envoyée. Vérifiez votre connexion et réessayez. Votre texte est toujours ici.',
      busy: 'Votre demande n’a pas été envoyée, car il y en a eu trop à la fois. Attendez une minute et réessayez. Votre texte est toujours ici.',
      rejected: 'Votre demande n’a pas été envoyée. Vérifiez les champs indiqués et réessayez.',
      unconnected: 'Votre demande n’a pas été envoyée, car ce formulaire n’est pas encore relié à une boîte de réception. Copiez-la pour la conserver.',
      copied: 'Demande copiée.',
      copyFailed: 'Votre navigateur a bloqué la copie. Sélectionnez le texte ci-dessous et copiez-le à la main.',
    },
    errors: {
      name: 'Entrez votre nom.',
      email: 'Entrez une adresse courriel pour recevoir notre réponse, comme nom@exemple.com.',
      service: 'Choisissez un service.',
      message: 'Décrivez votre projet en quelques mots au moins.',
    },
    subject: 'Nouveau projet : {service}',
  },
}
