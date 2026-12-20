import {test,expect} from 'vitest';
import fs from 'node:fs';
import vm from 'node:vm';

const auth=fs.readFileSync(new URL('../../auth/auth.js',import.meta.url),'utf8');
const login=auth.slice(auth.indexOf('function initTeacherLogin()'),auth.indexOf('\nasync function initTeacherPasswordReset()'));
async function lesson({verifiedEmail='teacher@fixture.wa.edu.au',profile={id:'fictional-teacher',email:'teacher@fixture.wa.edu.au'},authError=null,lesson=true}={}){
 let submit,redirected=false,focused=false;
 const feedback={},shell={innerHTML:'',querySelector:()=>({focus(){focused=true;}})};
 const fields={'teacher-login-form':{addEventListener:(_,fn)=>{submit=fn;}},'teacher-login-email':{value:'teacher@fixture.wa.edu.au'},'teacher-login-password':{value:'fictional-fixture-only'},'teacher-login-feedback':feedback};
 const context={document:{getElementById:id=>fields[id],querySelector:()=>shell,title:''},URLSearchParams,location:{search:lesson?'?lesson=markets':''},Date,isAllowedTeacherEmail:()=>true,readState:()=>({}),writeState(){},getTeacherProfileByEmail:async()=>profile,ensureTeacherProfileFromState:async()=>profile,initAuthContext(){},redirectAfterDelay(){redirected=true;},getSupabaseClientOrNull:async()=>({auth:{signInWithPassword:async()=>({error:null}),getUser:async()=>({error:authError,data:{user:verifiedEmail?{email:verifiedEmail}:null}})}})};
 vm.runInNewContext(login+';initTeacherLogin();',context);await submit({preventDefault(){}});
 return {feedback,shell,redirected,focused,title:context.document.title};
}
for(const [name,options]of [
 ['absent verified user',{verifiedEmail:null}],
 ['mismatched verified identity',{verifiedEmail:'other@fixture.wa.edu.au'}],
 ['failed server verification',{authError:{message:'fixture failure'}}],
 ['missing teacher profile',{profile:null}],
 ['mismatched teacher profile',{profile:{id:'fictional-other',email:'other@fixture.wa.edu.au'}}]
])test('Market teacher resources reject '+name,async()=>{
 const result=await lesson(options);expect(result.shell.innerHTML).toBe('');expect(result.feedback.className).toBe('feedback bad');expect(result.redirected).toBe(false);
});
test('Market lesson requires matching server user and teacher profile before showing resources',async()=>{
 const result=await lesson();expect(result.shell.innerHTML).toContain('The Unclaimed Challenge');expect(result.title).toContain('Teacher Resources');expect(result.focused).toBe(true);expect(result.redirected).toBe(false);
});
test('ordinary teacher sign-in keeps its original dashboard return',async()=>{
 const result=await lesson({lesson:false});expect(result.redirected).toBe(true);expect(result.shell.innerHTML).toBe('');
});

const feedbackSource=fs.readFileSync(new URL('../../src/services/feedback-widget.js',import.meta.url),'utf8');
const begin=feedbackSource.indexOf('  async function verifiedTeacher()'),end=feedbackSource.indexOf('\n  async function init()',begin);
async function canSend({pathname='/dashboards/teacher.html',user={email:'teacher@fixture.wa.edu.au'},row={id:'fictional-teacher'},error=null}={}){
 const context={windowObj:{location:{pathname}},getSupabaseClientOrNull:async()=>({auth:{getUser:async()=>({data:{user},error})},from:table=>{expect(table).toBe('teachers');return {select:()=>({eq:(column,email)=>{expect(column).toBe('email');expect(email).toBe(user.email);return {maybeSingle:async()=>({data:row,error:null})};}})};}})};
 return vm.runInNewContext(feedbackSource.slice(begin,end)+';verifiedTeacher();',context);
}
test('feedback authority comes from verified user and teacher row, never a student route or absent session',async()=>{
 expect(await canSend()).toBe(true);expect(await canSend({pathname:'/dashboards/student.html'})).toBe(false);expect(await canSend({user:null})).toBe(false);expect(await canSend({row:null})).toBe(false);expect(await canSend({error:{message:'offline'}})).toBe(false);
});
test('student/auth entry pages omit feedback collection and shop requests remain text-only',()=>{
 for(const name of ['auth/add-students.html','auth/create-class.html','auth/index.html','auth/manage-students.html','auth/student-login.html','auth/teacher-reset-password.html','auth/teacher-signup.html','dashboards/student.html','dashboards/community.html','dashboards/global.html','dashboards/leaderboard.html'])expect(fs.readFileSync(new URL('../../'+name,import.meta.url),'utf8')).not.toContain('feedback-widget.js');
 const shop=fs.readFileSync(new URL('../../shop/shop.js',import.meta.url),'utf8');expect(shop).not.toContain('shop-request-image');expect(shop).not.toContain('pendingStoreImage');expect(shop).toContain('flag');
});
