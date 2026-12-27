#pragma once
#include "Components/AudioComponent.h"
#include "GameFramework/Pawn.h"
#include "Sound/SoundWaveProcedural.h"
#include "UObject/StrongObjectPtr.h"

// Receiver samples are generated from the same source as the offline edition.
// One wave per tuning change keeps queued static off a newly selected channel.
namespace DeckAudio92
{
    #include "Carrier92.inl"
    static_assert(sizeof(short)==2,"Mono receiver samples must be 16-bit PCM");
    struct Receiver
    {
        TStrongObjectPtr<USoundWaveProcedural> Wave;
        UAudioComponent* Output=nullptr;
        int Selected=-1;
        bool Audible=false;
        void Attach(APawn* Owner){
            Output=NewObject<UAudioComponent>(Owner);
            Owner->AddInstanceComponent(Output);
            Output->SetupAttachment(Owner->GetRootComponent());
            Output->SetAutoActivate(false);
            Output->RegisterComponent();
        }
        void Silence(){
            if(Output&&Selected>=0){
                Output->Stop();
                Output->SetSound(nullptr);
            }
            Selected=-1;
            Wave.Reset();
        }
        void Listen(int Band,bool InRange,bool Replay){
            if(!Output||!Audible||Band<0||Band>2){
                if(Selected>=0)Silence();
                return;
            }
            const int Clip=Band==1&&!InRange&&!Replay?3:Band;
            const bool Start=Clip!=Selected;
            if(Start){
                Silence();
                Wave.Reset(NewObject<USoundWaveProcedural>(Output));
                Wave->SetSampleRate(SampleRate);
                Wave->NumChannels=1;
                Wave->bLooping=false;
                Wave->Duration=INDEFINITELY_LOOPING_DURATION;
                Output->SetSound(Wave.Get());
                Selected=Clip;
            }
            if(Wave->GetAvailableAudioByteCount()<SampleRate){
                Wave->QueueAudio(reinterpret_cast<const uint8*>(Clips[Clip]),int32(sizeof(Clips[Clip])));
            }
            if(Start)Output->Play();
        }
    };
}
