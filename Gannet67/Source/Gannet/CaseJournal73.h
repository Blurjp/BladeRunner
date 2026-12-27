#pragma once

// Keep a verified current case and one earlier case in the same directory.
// A partial write can be a valid history prefix, so verify every byte of the
// new history before moving the old one. Never overwrite a concurrent install.
namespace CaseJournal73
{
    template<class Files,class String>
    String ReadPath(Files& Storage,const String& Current,const String& Previous)
    {
        return !Storage.Exists(Current)&&Storage.Exists(Previous)?Previous:Current;
    }

    template<class Files,class String>
    bool Commit(Files& Storage,const String& Current,const String& Previous,
                const String& Pending,const String& Contents)
    {
        if(Storage.Exists(Pending))return false;
        String Check;
        if(!Storage.Write(Pending,Contents)||!Storage.Read(Pending,Check)||Check!=Contents){
            Storage.Discard(Pending);
            return false;
        }
        const bool Rotate=Storage.Exists(Current);
        if(Rotate&&!Storage.Rename(Current,Previous,true)){
            Storage.Discard(Pending);
            return false;
        }
        if(Storage.Rename(Pending,Current,false))return true;
        // On failure the preceding decision is still usable at Previous,
        // even if the filesystem will not let us move it back immediately.
        if(Rotate&&!Storage.Exists(Current))Storage.Rename(Previous,Current,false);
        Storage.Discard(Pending);
        return false;
    }
}
