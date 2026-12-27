#pragma once
#include "CoreMinimal.h"
#include "Components/AudioComponent.h"
#include "GameFramework/Pawn.h"
#include "Sound/SoundWave.h"

// The native audio bank is optional. Missing effects must never prevent
// reading a caption or inspecting a room. Components belong to the pawn.
namespace Foley83
{
    class Bank
    {
        UAudioComponent* Sounds[6]{};
    public:
        void Build(APawn* Owner)
        {
            if(!Owner||!Owner->GetRootComponent())return;
            const TCHAR* Names[]={TEXT("FX_Before"),TEXT("FX_OnTime"),TEXT("FX_After"),
                TEXT("FX_Water"),TEXT("FX_Key"),TEXT("FX_Entry")};
            for(int I=0;I<6;++I){
                if(Sounds[I])continue;
                const FString Path=FString::Printf(TEXT("/Game/Ebb/Visitor83/Sound/%s.%s"),Names[I],Names[I]);
                auto* Wave=LoadObject<USoundWave>(nullptr,*Path,nullptr,LOAD_NoWarn|LOAD_Quiet);
                if(!Wave)continue;
                auto* Source=NewObject<UAudioComponent>(Owner);
                Owner->AddInstanceComponent(Source);
                Source->SetupAttachment(Owner->GetRootComponent());
                Source->SetAutoActivate(false);
                Source->SetVolumeMultiplier(.44f);
                Source->SetSound(Wave);
                Source->RegisterComponent();
                Sounds[I]=Source;
            }
        }
        void Stop(){
            for(auto* Source:Sounds)if(Source&&Source->IsPlaying())Source->Stop();
        }
        void Play(int Index){
            Stop();
            if(Index>=0&&Index<6&&Sounds[Index])Sounds[Index]->Play();
        }
    };
}
