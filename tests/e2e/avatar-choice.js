// Old body IDs remain editable under the explicitly opened test section.
export async function selectTestCharacter(page,body){
 await page.getByText('Test characters',{exact:true}).click();
 await page.getByLabel('Test character',{exact:true}).selectOption(body);
}

// Fictional owned account with the final exploration photo already banked.
// Leave practice at zero unless a test specifically needs earned Dress ups.
export async function afterExploration(page,practice=0){
 await page.addInitScript(mask=>{
  localStorage.setItem('ce-player:e2e-owned:ce-discovery-journey-v1',JSON.stringify({discoveries:{oval:{id:'oval'}}}));
  if(mask)localStorage.setItem('ce-player:e2e-owned:ce-studio-practice-v1',String(mask));
 },practice);
}

// Archived garments are available only in the isolated public preview.
// Reopen inside the same tab. A reload deliberately clears the preview.
export async function reopenPreview(page){
 await page.locator('#places-toggle').click();
 await page.locator('#studio-view').click();
 await page.locator('[data-tab="style"]').click();
}
