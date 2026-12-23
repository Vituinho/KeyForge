"use client"
import { useEffect,useState } from 'react'
import { useAuth } from '@/lib/auth/authContext'
import { loadPlayerProfile,savePlayerProfile,STORAGE_KEY } from '@/lib/storage/playerStorage'
import { fetchCloudPlayerProfile } from '@/lib/storage/cloudPlayerStorage'
import { hasLocalProgress,preserveLegacyLocal,scopedStorageKey } from '@/lib/storage/progressionTrust'
import { useI18n } from '@/lib/i18n/i18nContext'
/** Personal saves are retained separately; only the server can populate verified progression. */
export function MigrationSyncManager() {
 const {user,isAuthenticated}=useAuth()
 const {t}=useI18n()
 const [notice,setNotice]=useState(false)
 useEffect(()=>{
  if(!isAuthenticated||!user||user.isGuest) return
  let cancelled=false
  let timer:ReturnType<typeof setTimeout>|undefined
  void fetchCloudPlayerProfile(user.id).then(cloud=>{
   if(cancelled||!cloud) return
   const personal=loadPlayerProfile()
   preserveLegacyLocal(STORAGE_KEY,localStorage.getItem(scopedStorageKey(STORAGE_KEY)))
   savePlayerProfile({...cloud,onboardingCompleted:personal.onboardingCompleted,worldIntroSeen:personal.worldIntroSeen})
   // Explain once, and only to someone who actually has guest progress in this browser.
   const shown='keyforge_legacy_notice:'+user.id
   if(localStorage.getItem(shown)||!hasLocalProgress(localStorage.getItem(STORAGE_KEY))) return
   localStorage.setItem(shown,'1')
   setNotice(true)
   timer=setTimeout(()=>setNotice(false),8000)
  }).catch(()=>{})
  return()=>{cancelled=true;if(timer) clearTimeout(timer)}
 },[user,isAuthenticated])
 return notice?<div role='status' className='fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 z-50 max-w-sm p-4 rounded-2xl bg-emerald-950/90 border border-emerald-500/30 text-emerald-300 text-xs shadow-2xl'>{t('security.legacyNotice')}</div>:null
}
