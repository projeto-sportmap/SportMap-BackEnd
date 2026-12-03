import { Router } from 'express';
 
import esportesRoutes from './esportes.route.js';
import comentariosRoutes from './comentarios.routes.js';
import seguidoresRoutes from './seguidores.route.js';
import usuariosRoutes from './usuarios.route.js';
import conversasRoutes from './conversas.route.js';
import publicacoesRoutes from './publicacoes.route.js';
import curtidasRoutes from './curtidas.route.js';
import usuarioEsportesRoutes from './usuario-esportes.route.js';
import publicacaoMidiasRoutes from './publimidia.route.js';
import atividadesRoutes from './atividades.route.js';
import mensagensRoutes from './mensagens.route.js';
import conversa_participantesRoutes from './conversa_participantes.route.js';
import anuncio_favoritosRoutes from './anuncio_favoritos.route.js';
import anuncio_midiasRoutes from './anuncio_midias.route.js';
import anunciosRoutes from './anuncios.route.js';
import avaliacoesRoutes from './avaliacoes.route.js';
import compartilhamentosRoutes from './compartilhamentos.route.js';
import loginRoutes from './auth.route.js';    // auth.route = login - NÃO MUDAR
import adminRoutes from './admin.route.js';   // junto dos outros imports
import notificationsRoutes from './notifications.route.js';
import uploadsRoutes from './uploads.route.js';
 
const routes = Router();
 
routes.use(adminRoutes);                        // depois de routes.use(loginRoutes);
routes.use(notificationsRoutes);
routes.use(uploadsRoutes);
routes.use(esportesRoutes);
routes.use(comentariosRoutes);
routes.use(seguidoresRoutes);
routes.use(usuariosRoutes);
routes.use(conversasRoutes);
routes.use(publicacoesRoutes);
routes.use(curtidasRoutes);
routes.use(usuarioEsportesRoutes);
routes.use(publicacaoMidiasRoutes);
routes.use(atividadesRoutes);
routes.use(mensagensRoutes);
routes.use(conversa_participantesRoutes);
routes.use(anuncio_favoritosRoutes);
routes.use(anuncio_midiasRoutes);
routes.use(anunciosRoutes);
routes.use(avaliacoesRoutes);
routes.use(compartilhamentosRoutes);
routes.use(loginRoutes);

/*
 * Autenticação
 *
 * POST /login
 * POST /logout
 */
 
export default routes;
