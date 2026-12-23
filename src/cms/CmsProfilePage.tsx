import { useState, type FormEvent } from "react";
import { KeyRound, Loader2, Save, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiRequest } from "./api";
import { useCmsAuth } from "./AuthContext";

export default function CmsProfilePage() {
  const { user, refreshUser, logout } = useCmsAuth();
  const [firstName,setFirstName]=useState(user?.firstName??"");
  const [lastName,setLastName]=useState(user?.lastName??"");
  const [currentPassword,setCurrentPassword]=useState("");
  const [newPassword,setNewPassword]=useState("");
  const [confirmPassword,setConfirmPassword]=useState("");
  const [savingProfile,setSavingProfile]=useState(false);
  const [savingPassword,setSavingPassword]=useState(false);
  if(!user)return null;

  async function saveProfile(e:FormEvent){e.preventDefault();setSavingProfile(true);try{
    await apiRequest<{success:boolean}>("/api/auth/account/profile",{method:"PATCH",body:JSON.stringify({firstName,lastName})});
    await refreshUser(); toast.success("Profil je spremljen.");
  }catch(error){toast.error(error instanceof Error?error.message:"Spremanje profila nije uspjelo.");}finally{setSavingProfile(false)}}

  async function changePassword(e:FormEvent){e.preventDefault();
    if(newPassword.length<10){toast.error("Nova lozinka mora imati najmanje 10 znakova.");return;}
    if(newPassword!==confirmPassword){toast.error("Nove lozinke se ne podudaraju.");return;}
    setSavingPassword(true);try{
      await apiRequest<{success:boolean}>("/api/auth/account/change-password",{method:"POST",body:JSON.stringify({currentPassword,newPassword})});
      toast.success("Lozinka je promijenjena. Prijavite se ponovno."); await logout(); window.location.href="/iskra/prijava";
    }catch(error){toast.error(error instanceof Error?error.message:"Promjena lozinke nije uspjela.");}finally{setSavingPassword(false)}}

  return <div className="space-y-6">
    <section className="rounded-[2rem] border bg-white p-6 shadow-sm sm:p-8">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary"><UserRound className="h-7 w-7"/></div>
      <h1 className="mt-5 text-3xl font-extrabold">Moj profil</h1>
      <p className="mt-2 text-muted-foreground">Uredite svoje podatke i promijenite lozinku.</p>
    </section>
    <div className="grid gap-6 xl:grid-cols-2">
      <form onSubmit={saveProfile} className="rounded-[2rem] border bg-white p-6 shadow-sm sm:p-8 space-y-5">
        <h2 className="text-xl font-extrabold">Osobni podaci</h2>
        <div><label className="text-sm font-bold">Ime</label><Input value={firstName} onChange={e=>setFirstName(e.target.value)} className="mt-2 h-12 rounded-2xl" required/></div>
        <div><label className="text-sm font-bold">Prezime</label><Input value={lastName} onChange={e=>setLastName(e.target.value)} className="mt-2 h-12 rounded-2xl" required/></div>
        <div><label className="text-sm font-bold">E-mail</label><Input value={user.email} disabled className="mt-2 h-12 rounded-2xl"/></div>
        <Button disabled={savingProfile} className="h-12 rounded-2xl px-5">{savingProfile?<Loader2 className="mr-2 h-5 w-5 animate-spin"/>:<Save className="mr-2 h-5 w-5"/>}Spremi profil</Button>
      </form>
      <form onSubmit={changePassword} className="rounded-[2rem] border bg-white p-6 shadow-sm sm:p-8 space-y-5">
        <div className="flex items-center gap-3"><KeyRound className="h-6 w-6 text-primary"/><h2 className="text-xl font-extrabold">Promjena lozinke</h2></div>
        <div><label className="text-sm font-bold">Trenutna lozinka</label><Input type="password" value={currentPassword} onChange={e=>setCurrentPassword(e.target.value)} className="mt-2 h-12 rounded-2xl" required/></div>
        <div><label className="text-sm font-bold">Nova lozinka</label><Input type="password" value={newPassword} onChange={e=>setNewPassword(e.target.value)} className="mt-2 h-12 rounded-2xl" placeholder="Najmanje 10 znakova" required/></div>
        <div><label className="text-sm font-bold">Ponovite novu lozinku</label><Input type="password" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} className="mt-2 h-12 rounded-2xl" required/></div>
        <Button disabled={savingPassword} className="h-12 rounded-2xl px-5">{savingPassword?<Loader2 className="mr-2 h-5 w-5 animate-spin"/>:<KeyRound className="mr-2 h-5 w-5"/>}Promijeni lozinku</Button>
      </form>
    </div>
  </div>;
}
