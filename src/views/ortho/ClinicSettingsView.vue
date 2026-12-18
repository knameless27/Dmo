<template>
  <main class="settings-page">
    <header><p class="eyebrow">CONFIGURACIÓN · CLÍNICA ACTIVA</p><h1>Información de la clínica</h1><p>Estos datos pertenecen al negocio seleccionado y se guardan en el servidor.</p></header>
    <StateMessage v-if="error" kind="error" :message="error" />
    <StateMessage v-if="success" kind="success" :message="success" />
    <StateMessage v-if="loading" kind="loading" message="Cargando información…" />
    <nav v-if="!loading" class="section-nav" aria-label="Secciones de configuración"><button v-for="item in sections" :key="item.id" type="button" :aria-current="section===item.id ? 'page' : null" @click="section=item.id">{{ item.label }}</button></nav>
    <form v-if="!loading && section==='general'" class="settings-form" @submit.prevent="save">
      <label>Nombre de la clínica<input v-model.trim="form.name" required maxlength="150"></label>
      <label>Nombre comercial<input v-model.trim="form.commercial_name" maxlength="150"></label>
      <label>Identificador público<input v-model.trim="form.slug" required maxlength="150" pattern="[A-Za-z0-9-]+"><small>Se usa para identificar la clínica en enlaces.</small></label>
      <label class="wide">Descripción<textarea v-model.trim="form.description" maxlength="2000" rows="3"></textarea></label>
      <label>Correo de contacto<input v-model.trim="form.email" type="email" maxlength="255"></label>
      <label>Teléfono<input v-model.trim="form.phone" maxlength="30"></label>
      <label class="wide">Dirección<input v-model.trim="form.address" maxlength="255"></label>
      <label>Ciudad<input v-model.trim="form.city" maxlength="120"></label>
      <label>País<input v-model.trim="form.country" maxlength="2" minlength="2"></label>
      <label>Tipo de identificación<input v-model.trim="form.identification_type" maxlength="30" placeholder="NIT"></label>
      <label>Número de identificación<input v-model.trim="form.identification_number" maxlength="80"></label>
      <label>Zona horaria<select v-model="form.timezone" required><option v-for="zone in timezones" :key="zone" :value="zone">{{ zone }}</option></select></label>
      <div class="wide actions"><button type="submit" :disabled="saving">{{ saving ? 'Guardando…' : 'Guardar cambios' }}</button></div>
    </form>
    <form v-if="!loading && section==='operation'" class="settings-form" @submit.prevent="save"><h2 class="wide">Agenda y horario general</h2><p class="wide">Horario y duración quedan guardados como configuración general; aún no reemplazan disponibilidad por profesional ni las reglas de duración de cada servicio.</p><label>Duración predeterminada (minutos)<input v-model.number="form.default_appointment_duration" type="number" min="5" max="480"></label><label>Zona horaria<select v-model="form.timezone" required><option v-for="zone in timezones" :key="zone" :value="zone">{{ zone }}</option></select></label><fieldset class="wide hours"><legend>Horario habitual</legend><div v-for="day in days" :key="day.id" class="day-row"><span>{{ day.label }}</span><input v-model="form.business_hours[day.id].enabled" type="checkbox" :aria-label="`${day.label} abierto`"><input v-model="form.business_hours[day.id].open" type="time" :disabled="!form.business_hours[day.id].enabled"><input v-model="form.business_hours[day.id].close" type="time" :disabled="!form.business_hours[day.id].enabled"></div></fieldset><div class="wide actions"><button type="submit" :disabled="saving">{{ saving ? 'Guardando…' : 'Guardar cambios' }}</button></div></form>
    <section v-if="!loading && section==='modules'" class="settings-form module-links"><h2>Configuración operativa</h2><p>Estos módulos reutilizan los servicios existentes y guardan sus datos en el backend.</p><RouterLink to="/ortho/services">Servicios</RouterLink><RouterLink to="/ortho/professionals">Profesionales y disponibilidad</RouterLink><RouterLink to="/ortho/procedures">Procedimientos</RouterLink><RouterLink to="/ortho/treatments">Tratamientos</RouterLink><RouterLink to="/ortho/consents">Consentimientos</RouterLink><RouterLink to="/ortho/agenda">Agenda</RouterLink></section>
    <form v-if="!loading && section==='preferences'" class="settings-form" @submit.prevent="save"><h2 class="wide">Preferencias y portal público</h2><p class="wide">Estas opciones se guardan en la clínica; los formatos regionales y la publicación del portal aún no se aplican a otras vistas mientras no exista esa integración.</p><label>Formato regional<select v-model="form.locale"><option value="es-CO">Español (Colombia)</option><option value="es-MX">Español (México)</option><option value="es-PE">Español (Perú)</option><option value="es-CL">Español (Chile)</option><option value="es-AR">Español (Argentina)</option></select></label><label>Moneda<select v-model="form.currency"><option v-for="currency in currencies" :key="currency">{{ currency }}</option></select></label><label><span>Mostrar datos públicos de contacto</span><input v-model="form.public_settings.show_contact" type="checkbox"></label><p class="wide">Las notificaciones se habilitarán cuando exista un proveedor configurado. La carga y publicación de logo requiere almacenamiento seguro y queda pendiente.</p><div class="wide actions"><button type="submit" :disabled="saving">{{ saving ? 'Guardando…' : 'Guardar preferencias' }}</button></div></form>
    <section v-if="!loading && section==='members'" class="settings-form member-section"><h2>Usuarios de la clínica</h2><p>La administración está limitada a propietarios y administradores. Puedes asociar una cuenta existente por correo; invitaciones para cuentas nuevas aún no están disponibles.</p><StateMessage v-if="memberError" kind="error" :message="memberError"/><div v-for="member in members" :key="member.id" class="member-row"><div><strong>{{ member.name }}</strong><small>{{ member.email }} · {{ member.status }}</small></div><select :value="member.role" :disabled="member.id===userId || member.role==='business_owner' || !canManageMembers" :aria-label="`Rol de ${member.name}`" @change="changeMember(member,$event)"><option :value="member.role">{{ roleLabel(member.role) }}</option><option v-for="role in assignableRoles" :key="role" :value="role">{{ roleLabel(role) }}</option></select><button v-if="member.id!==userId && member.role!=='business_owner' && canManageMembers" type="button" @click="toggleMember(member)">{{ member.status==='active'?'Desactivar':'Reactivar' }}</button></div><form v-if="canManageMembers" class="add-member" @submit.prevent="addExistingMember"><label>Correo de cuenta existente<input v-model.trim="newMemberEmail" type="email" autocomplete="email" required></label><label>Rol<select v-model="newMemberRole"><option value="professional">Profesional</option><option value="receptionist">Recepción</option><option v-if="role==='business_owner'" value="business_admin">Administrador</option></select></label><button type="submit">Asociar usuario</button></form></section>
    <section v-if="!loading && section==='permissions'" class="settings-form permissions-section"><h2>Capacidades por rol</h2><p>Esta matriz procede del backend. Los roles pertenecen a cada membresía de negocio.</p><StateMessage v-if="permissionError" kind="error" :message="permissionError"/><div v-else class="permission-grid"><strong>Módulo / acción</strong><strong v-for="roleName in roles" :key="roleName">{{ roleLabel(roleName) }}</strong><template v-for="permission in permissionNames" :key="permission"><span>{{ permission }}</span><span v-for="candidate in roles" :key="candidate">{{ capabilities[candidate]?.includes(permission) ? 'Permitido' : 'Sin acceso' }}</span></template></div><small>Los permisos individuales de Spatie son globales y no se editan desde esta pantalla; el backend valida las capacidades por rol de membresía.</small></section>
  </main>
</template>

<script>
import businessApi from "api/business/index.js";
import StateMessage from "@/components/StateMessage.vue";

const timezones = ["America/Bogota", "America/Lima", "America/Mexico_City", "America/Santiago", "America/Argentina/Buenos_Aires", "America/New_York", "UTC"];
const defaultHours = () => Object.fromEntries(['monday','tuesday','wednesday','thursday','friday','saturday','sunday'].map(day=>[day,{enabled:false,open:'',close:''}]));
export default {
  components: { StateMessage },
  data() { return { timezones, currencies:['COP','MXN','PEN','CLP','ARS','USD'],days:[{id:'monday',label:'Lunes'},{id:'tuesday',label:'Martes'},{id:'wednesday',label:'Miércoles'},{id:'thursday',label:'Jueves'},{id:'friday',label:'Viernes'},{id:'saturday',label:'Sábado'},{id:'sunday',label:'Domingo'}], roles:['business_owner','business_admin','professional','receptionist','platform_admin'], capabilities:{}, permissionError:'', sections:[{id:'general',label:'Información general'},{id:'operation',label:'Operación'},{id:'modules',label:'Módulos'},{id:'preferences',label:'Preferencias'},{id:'members',label:'Usuarios y roles'},{id:'permissions',label:'Permisos'}], section:'general', loading: true, saving: false, error: "", success: "", memberError:"", businessId: null, role:'', userId:null, members:[], newMemberEmail:'', newMemberRole:'professional', form: { name: "", commercial_name:"", description:"", slug: "", email: "", phone: "", address: "", city:"", country:"", identification_type:"", identification_number:"", timezone: "America/Bogota", default_appointment_duration:null, locale:'es-CO',currency:'COP',business_hours:defaultHours(),preferences:{},public_settings:{show_contact:false} } }; },
  async created() {
    try {
      const response = await businessApi.list();
      const businesses = response.data?.data || response.data || [];
      this.businessId = businesses.find(item => String(item.id) === String(localStorage.getItem("active_business_id")))?.id;
      if (!this.businessId) throw new Error("No se encontró la clínica activa en tu cuenta.");
      const business = businesses.find(item => String(item.id) === String(this.businessId));
      this.form = { ...this.form, ...business, business_hours:business.business_hours||defaultHours(), preferences:business.preferences||{}, public_settings:{show_contact:false,...(business.public_settings||{})} };
      const credentials = JSON.parse(localStorage.getItem('user_data') || '{}');
      this.userId = credentials.user?.id || credentials.id;
      this.role = business.pivot?.role || '';
      if (['business_owner','business_admin'].includes(this.role)) {
        const memberResponse = await businessApi.members(this.businessId);
        this.members = memberResponse.data?.data || memberResponse.data || [];
      }
      try { const permissionsResponse = await businessApi.capabilities(this.businessId); this.capabilities = permissionsResponse.data?.data || permissionsResponse.data || {}; this.roles = Object.keys(this.capabilities); }
      catch (error) { this.permissionError = error.userMessage || 'No fue posible consultar las capacidades del backend.'; }
    } catch (error) { this.error = error.userMessage || error.message || "No fue posible cargar la información."; }
    finally { this.loading = false; }
  },
  methods: {
    roleLabel(role){return ({business_owner:'Propietario',business_admin:'Administrador',professional:'Profesional',receptionist:'Recepción',platform_admin:'SuperAdmin','super-admin':'SuperAdmin'})[role]||role;},
    async changeMember(member,event){try{await businessApi.updateMember(this.businessId,member.id,{role:event.target.value,status:member.status});member.role=event.target.value;}catch(error){this.memberError=error.userMessage||'No se pudo actualizar el rol.';event.target.value=member.role;}},
    async toggleMember(member){try{const status=member.status==='active'?'inactive':'active';await businessApi.updateMember(this.businessId,member.id,{role:member.role,status});member.status=status;}catch(error){this.memberError=error.userMessage||'No se pudo cambiar el estado de la membresía.';}},
    async addExistingMember(){try{this.memberError='';await businessApi.addMember(this.businessId,{email:this.newMemberEmail,role:this.newMemberRole});const response=await businessApi.members(this.businessId);this.members=response.data?.data||response.data||[];this.newMemberEmail='';}catch(error){this.memberError=error.userMessage||'No se pudo asociar la cuenta. Verifica que el correo ya tenga una cuenta.';}},
    async save() {
      this.error = ""; this.success = ""; this.saving = true;
      try {
        const response = await businessApi.update(this.businessId, this.form);
        const business = response.data?.data || response.data;
        this.form = { ...this.form, ...business };
        this.success = "Información de la clínica guardada.";
        window.dispatchEvent(new Event("lumii:business-updated"));
      } catch (error) { this.error = error.userMessage || "No fue posible guardar los cambios."; }
      finally { this.saving = false; }
    },
  },
  computed:{canManageMembers(){return ['business_owner','business_admin'].includes(this.role);},assignableRoles(){return this.role==='business_owner'?['business_admin','professional','receptionist']:['professional','receptionist'];},permissionNames(){return [...new Set(Object.values(this.capabilities).flat())].sort();}},
};
</script>

<style scoped>
.settings-page{max-width:1000px;margin:auto;padding:clamp(1.2rem,3vw,2.5rem)}header>p:last-child{color:var(--color-text-muted)}.eyebrow{margin:0;color:var(--color-primary);font-size:.68rem;font-weight:750;letter-spacing:.14em}.settings-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem;margin-top:1.5rem;padding:1.5rem;background:var(--color-surface);border:1px solid var(--color-border)}label{display:grid;gap:.4rem;font-weight:650;font-size:.83rem}label small{color:var(--color-text-muted);font-weight:400}input,select{width:100%;min-height:44px;padding:.65rem .75rem;border:1px solid var(--color-border);border-radius:var(--radius-sm);background:var(--color-surface);color:var(--color-text)}.wide{grid-column:1/-1}.actions{display:flex;justify-content:flex-end;padding-top:.5rem}button{min-height:44px;padding:.65rem 1.1rem;background:var(--color-primary);color:white;border-radius:var(--radius-sm);font-weight:700}button:disabled{opacity:.65}@media(max-width:620px){.settings-form{grid-template-columns:1fr;padding:1rem}.wide{grid-column:auto}}
.section-nav{display:flex;gap:.5rem;overflow-x:auto;margin:1.2rem 0;border-bottom:1px solid var(--color-border)}.section-nav button{flex:0 0 auto;background:transparent;color:var(--color-text-muted);border-bottom:2px solid transparent}.section-nav button[aria-current="page"]{color:var(--color-primary);border-color:var(--color-primary)}.module-links,.member-section,.permissions-section{grid-template-columns:1fr}.module-links a{padding:.8rem;border-bottom:1px solid var(--color-border)}.member-row{display:grid;grid-template-columns:minmax(0,1fr) 180px auto;align-items:center;gap:.7rem;padding:.75rem 0;border-bottom:1px solid var(--color-border)}.member-row div{display:grid;gap:.2rem}.member-row small{color:var(--color-text-muted)}.add-member{display:grid;grid-template-columns:1fr 1fr auto;align-items:end;gap:.7rem;padding-top:1rem}.permission-grid{display:grid;grid-template-columns:1.2fr repeat(4,1fr);gap:0}.permission-grid>*{padding:.65rem;border-bottom:1px solid var(--color-border);font-size:.8rem}.day-row{display:grid;grid-template-columns:minmax(80px,1fr) 44px 1fr 1fr;align-items:center;gap:.5rem;padding:.35rem 0}.day-row input[type=checkbox]{min-height:24px}.hours{border:1px solid var(--color-border);padding:1rem}@media(max-width:620px){.member-row{grid-template-columns:1fr}.add-member{grid-template-columns:1fr}.permission-grid>*{padding:.45rem .2rem;font-size:.68rem}.day-row{grid-template-columns:1fr 36px 1fr 1fr}}
</style>
