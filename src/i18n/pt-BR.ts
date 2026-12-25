import type { Dict } from './en'

export const ptBR: Dict = {
  meta: {
    title: 'NexPage | Estúdio de Web Design e Desenvolvimento',
    description: 'A NexPage é um estúdio digital independente. Projetamos e desenvolvemos sites modernos, funcionais e profissionais para empresas, da primeira página à hospedagem.',
  },
  nav: { home: 'Início', about: 'Sobre', services: 'Serviços', projects: 'Projetos', contact: 'Contato' },
  ui: { skip: 'Ir para o conteúdo', main: 'Principal', footer: 'Rodapé', open: 'Abrir menu', close: 'Fechar menu', language: 'Idioma' },
  hero: {
    label: 'Estúdio digital independente',
    title: ['Projetamos.', 'Desenvolvemos.'],
    text: 'A NexPage cria sites modernos, funcionais e profissionais para empresas.',
    projects: 'Ver projetos',
    contact: 'Fale conosco',
  },
  about: {
    title: 'Um só estúdio para o site inteiro.',
    lead: 'A NexPage é um estúdio digital focado em design de sites, desenvolvimento e experiências online.',
    text: 'Aqui, design e desenvolvimento acontecem juntos. Assim, o site que você aprova é o site que vai ao ar: fácil de ler, rápido de abrir e simples de usar em qualquer tela.',
  },
  services: {
    title: 'Serviços',
    items: {
      design: { name: 'Web Design', text: 'Layouts claros e originais, pensados para o seu negócio e para quem você quer alcançar.' },
      development: { name: 'Desenvolvimento Web', text: 'Sites rápidos e acessíveis, feitos com código limpo para qualquer tela.' },
      ecommerce: { name: 'E-commerce', text: 'Lojas virtuais com páginas de produto simples e uma compra fácil de concluir.' },
      hosting: { name: 'Hospedagem e Manutenção', text: 'Publicação, atualizações e suporte para manter o seu site no ar e em dia.' },
    },
  },
  projects: {
    title: 'Projetos',
    empty: 'Projetos em breve.',
    emptyText: 'Novos sites aparecerão aqui assim que forem ao ar.',
    visit: 'Visitar o site',
    shot: 'Captura de tela do site {name}',
    newTab: 'abre em uma nova aba',
  },
  contact: {
    title: 'Vamos trabalhar juntos.',
    intro: 'Conte o que você está planejando. Responderemos por e-mail com perguntas ou um orçamento.',
    name: 'Nome', email: 'E-mail', service: 'Serviço', message: 'Sobre o projeto',
    start: 'Escreva para nós',
    choose: 'Escolha um serviço',
    other: 'Outro assunto',
    submit: 'Enviar mensagem',
    sending: 'Enviando…',
    copy: 'Copiar mensagem',
    how: {
      send: 'A sua mensagem vai para o nosso serviço de formulários. Esta página só confirma depois que o serviço aceitar.',
      mail: 'O botão abre o seu aplicativo de e-mail com a mensagem escrita. Nada é enviado até você clicar em enviar por lá.',
      none: 'Este formulário ainda não está ligado a uma caixa de entrada, então não consegue enviar nada. Você pode escrever a mensagem e copiá-la.',
    },
    status: {
      sent: 'A sua mensagem foi aceita. Responderemos para {email}.',
      opened: 'O seu aplicativo de e-mail deve ter aberto com a mensagem. Clique em enviar por lá para entregá-la. Se nada abriu, copie a mensagem.',
      failed: 'A sua mensagem não foi enviada. Verifique a conexão e tente de novo. O texto continua aqui.',
      busy: 'A sua mensagem não foi enviada porque chegaram muitas ao mesmo tempo. Espere um minuto e tente de novo. O texto continua aqui.',
      rejected: 'A sua mensagem não foi enviada. Verifique os campos marcados e tente de novo.',
      unconnected: 'A sua mensagem não foi enviada, porque este formulário ainda não está ligado a uma caixa de entrada. Copie o texto para guardá-lo.',
      copied: 'Mensagem copiada.',
      copyFailed: 'O navegador bloqueou a cópia. Selecione o texto abaixo e copie manualmente.',
    },
    errors: {
      name: 'Digite o seu nome.',
      email: 'Digite um e-mail para podermos responder, como nome@exemplo.com.',
      service: 'Escolha um serviço.',
      message: 'Descreva o projeto em pelo menos algumas palavras.',
    },
    subject: 'Novo projeto: {service}',
  },
}
