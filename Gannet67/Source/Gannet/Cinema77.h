#pragma once
#include "Works75.h"
#include "Components/SceneComponent.h"
#include "Components/SpotLightComponent.h"
#include "Components/TextRenderComponent.h"
#include "Engine/Texture2D.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "UObject/StrongObjectPtr.h"
#include <cmath>

// Low Tide, south bank. UE centimetres, +Y faces Bell Road. The owner
// switches off the older street only after Build has returned true.
namespace Cinema77
{
    inline constexpr double Centre=-9700.,Front=-2500.;
    inline FVector At(double X,double Y,double Z){return FVector(Centre+X,Front+Y,Z);}

    enum Image
    {
        Full, Aperture, Masked, Leader, Dark,
        Pending, Named, Delayed, Withdrawn, Shared, ImageCount
    };

    inline Image PrintFor(int Track,int Decision)
    {
        if(Decision==1)return Full;
        if(Decision==2)return Masked;
        if(Decision==3)return Dark;
        return Track==2?Aperture:Track==3?Leader:Full;
    }

    inline double DoorOffset(double X,double Y,bool AtStreet)
    {
        return Works75::LeafOffset(Works75::Centre+(X-Centre),Front-Y,AtStreet);
    }

    inline double Ease(double U)
    {
        U=FMath::Clamp(U,0.,1.);
        return U*U*(3.-2.*U);
    }

    struct Scene
    {
        UStaticMeshComponent *Road=nullptr,*Cinema=nullptr,*Miles=nullptr;
        UStaticMeshComponent* Leaf[2]{};
        USceneComponent *Spool[2]{},*Seat=nullptr,*Ticket=nullptr,*Title=nullptr;
        UPointLightComponent *DoorLamp[2]{},*House=nullptr,*Bounce=nullptr,*Viewer=nullptr;
        USpotLightComponent* Projector=nullptr;
        UMaterialInstanceDynamic *Screen=nullptr,*Notice=nullptr;
        TStrongObjectPtr<UTexture2D> Images[ImageCount];
        bool Built=false,Nearby=false,ShowingCredit=false;
        int Posted=-1,Shown=-1,Frame=-1,LastDecision=-1;
        double Offset=-1.,LastTime=-1.,SeatAmount=0.,TicketAmount=0.;

        bool Ready()const{return Built;}

        bool Build(APawn* Pawn)
        {
            if(Built)return true;
            if(!Pawn||!Pawn->GetRootComponent())return false;

            // Validate the whole installation before registering a single
            // component. Failed attempts leave no duplicate roads or lights.
            const auto Mesh=[](const TCHAR* Name){
                const FString Path=FString::Printf(TEXT("/Game/Ebb/Cinema77/%s.%s"),Name,Name);
                return LoadObject<UStaticMesh>(nullptr,*Path,nullptr,LOAD_NoWarn|LOAD_Quiet);
            };
            auto* Street=Mesh(TEXT("SM_Bell_Road"));
            auto* Theatre=Mesh(TEXT("SM_Low_Tide"));
            auto* Actor=Mesh(TEXT("SM_Miles_Vega"));
            auto* Gate=LoadObject<UStaticMesh>(nullptr,TEXT("/Game/Ebb/Works75/SM_Works_Gate.SM_Works_Gate"),
                                                nullptr,LOAD_NoWarn|LOAD_Quiet);
            auto* Box=LoadObject<UStaticMesh>(nullptr,TEXT("/Engine/BasicShapes/Cube.Cube"));
            auto* Drum=LoadObject<UStaticMesh>(nullptr,TEXT("/Engine/BasicShapes/Cylinder.Cylinder"));
            for(const auto* Shape:{Street,Theatre,Actor,Gate,Box,Drum}){
                if(!Shape||Shape->GetStaticMaterials().Num()==0)return false;
                for(const auto& Slot:Shape->GetStaticMaterials())if(!Slot.MaterialInterface)return false;
            }
            const int FilmIndex=Theatre->GetMaterialIndex(TEXT("LT_SilverScreen_07"));
            const int DeskIndex=Theatre->GetMaterialIndex(TEXT("LT_Notice_06"));
            if(FilmIndex<0||DeskIndex<0||DeskIndex==FilmIndex)return false;

            const TCHAR* const Names[]={
                TEXT("T_Atlas_Full"),TEXT("T_Atlas_Crop"),TEXT("T_Atlas_Mask"),
                TEXT("T_Film_Leader"),TEXT("T_Film_Quiet"),TEXT("T_Cinema_03"),
                TEXT("T_Board_Name"),TEXT("T_Board_Delay"),TEXT("T_Board_Erase"),TEXT("T_Board_Share")
            };
            static_assert(sizeof Names/sizeof Names[0]==ImageCount,"Check the cinema display table");
            TStrongObjectPtr<UTexture2D> Sources[ImageCount];
            for(int I=0;I<ImageCount;++I){
                const auto Path=FString::Printf(TEXT("/Game/Ebb/Cinema77/Textures/%s.%s"),Names[I],Names[I]);
                auto* Map=LoadObject<UTexture2D>(nullptr,*Path,nullptr,LOAD_NoWarn|LOAD_Quiet);
                const int W=I<=Masked?4096:I<=Dark?768:512;
                const int H=I<=Masked?2304:I<=Dark?432:202;
                if(!Map||Map->GetSizeX()!=W||Map->GetSizeY()!=H)return false;
                Sources[I].Reset(Map);
            }
            auto* FilmMID=UMaterialInstanceDynamic::Create(Theatre->GetMaterial(FilmIndex),Pawn);
            auto* DeskMID=UMaterialInstanceDynamic::Create(Theatre->GetMaterial(DeskIndex),Pawn);
            if(!FilmMID||!DeskMID)return false;
            // A static-only older import has the same slot names. Require
            // actual writable parameters, including the atlas origin.
            FilmMID->SetTextureParameterValue(TEXT("Panel"),Sources[Masked].Get());
            DeskMID->SetTextureParameterValue(TEXT("Panel"),Sources[Named].Get());
            if(FilmMID->K2_GetTextureParameterValue(TEXT("Panel"))!=Sources[Masked].Get()||
               DeskMID->K2_GetTextureParameterValue(TEXT("Panel"))!=Sources[Named].Get())return false;
            for(const TCHAR* Parameter:{TEXT("UOffset"),TEXT("VOffset"),TEXT("UScale"),TEXT("VScale")}){
                FilmMID->SetScalarParameterValue(Parameter,.375f);
                if(FilmMID->K2_GetScalarParameterValue(Parameter)!=.375f)return false;
            }
            for(int I=0;I<ImageCount;++I)Images[I].Reset(Sources[I].Get());
            Screen=FilmMID;Notice=DeskMID;
            Display(Full,0);
            Post(0);

            const auto Root=Pawn->GetRootComponent();
            const auto Fit=[Pawn](USceneComponent* Part,USceneComponent* Parent){
                Pawn->AddInstanceComponent(Part);
                Part->SetMobility(EComponentMobility::Movable);
                Part->SetupAttachment(Parent);
            };
            const auto Group=[&](FVector Position){
                auto* Part=NewObject<USceneComponent>(Pawn);
                Fit(Part,Root);
                Part->SetRelativeLocation(Position);
                Part->RegisterComponent();
                return Part;
            };
            const auto Place=[&](UStaticMesh* Shape,FVector Position){
                auto* Part=NewObject<UStaticMeshComponent>(Pawn);
                Fit(Part,Root);
                Part->SetStaticMesh(Shape);
                Part->SetCollisionEnabled(ECollisionEnabled::NoCollision);
                Part->SetCanEverAffectNavigation(false);
                Part->SetRelativeLocation(Position);
                if(Shape==Theatre){
                    Part->SetMaterial(FilmIndex,Screen);
                    Part->SetMaterial(DeskIndex,Notice);
                }
                Part->RegisterComponent();
                return Part;
            };
            Road=Place(Street,FVector::ZeroVector);
            Cinema=Place(Theatre,At(0,0,0));
            Miles=Place(Actor,At(0,-575,0));
            for(int I=0;I<2;++I)
                Leaf[I]=Place(Gate,At(I?67.5:-67.5,-Works75::Track,0));

            enum Finish { Ink, Brass, Copper, Bone, Wine, Piping, TicketBlue, Jade, FinishCount };
            const FLinearColor Paint[FinishCount]={
                {.006f,.016f,.021f},{.557f,.267f,.061f},{.309f,.077f,.025f},{.939f,.719f,.502f},
                {.269f,.019f,.032f},{.474f,.051f,.042f},{.184f,.591f,.957f},{.009f,.067f,.065f}
            };
            UMaterialInstanceDynamic* Skins[FinishCount]{};
            const auto Prop=[&](USceneComponent* Parent,Finish Tone,double X,double Y,double Z,
                                double W,double D,double H,bool Round=false,double Pitch=0.){
                auto* Part=NewObject<UStaticMeshComponent>(Pawn);
                Fit(Part,Parent);
                Part->SetStaticMesh(Round?Drum:Box);
                Part->SetCollisionEnabled(ECollisionEnabled::NoCollision);
                Part->SetCanEverAffectNavigation(false);
                Part->SetCastShadow(false);
                auto*& Skin=Skins[Tone];
                if(Skin)Part->SetMaterial(0,Skin);
                else if((Skin=Part->CreateDynamicMaterialInstance(0))!=nullptr)
                    Skin->SetVectorParameterValue(TEXT("Color"),Paint[Tone]);
                const auto Scale=Round?FVector(W,H,D):FVector(W,D,H);
                Part->SetRelativeTransform(FTransform(FRotator(Pitch,0,Round?90.:0.),FVector(X,Y,Z),Scale*.01));
                Part->RegisterComponent();
            };
            // Only the front spiders rotate. Their hubs pass ahead of
            // the fixed axles at Y=-434.35 and the windings at Y=-438.2.
            for(int I=0;I<2;++I){
                Spool[I]=Group(At(I?-366.:-434.,-436,183));
                for(int J=0;J<8;++J){
                    const double A=J*.7853981633974483;
                    const double S=std::sin(A),C=std::cos(A);
                    Prop(Spool[I],Brass,16.3*S,0,16.3*C,4.4,2.1,23.8,false,-45.*J);
                    Prop(Spool[I],Copper,17.9*S,1.5,17.9*C,1.1,.9,11,false,-45.*J);
                }
                Prop(Spool[I],Brass,0,2.6,0,16.3,4.5,16.3,true);
                Prop(Spool[I],Ink,0,5.4,0,11,4.3,11,true);
                Prop(Spool[I],Bone,0,7.94,0,7.1,1.1,1.4);
            }

            // The guest's seat pivots at the back of its pan. The static
            // seat back, armrests and feet are already in the building.
            Seat=Group(At(666,-526.4,47.1));
            Prop(Seat,Wine,-21.4,0,0,54.9,62.7,19.6);
            Prop(Seat,Piping,-48.95,0,4.3,.55,61.8,.64);
            for(int End:{-1,1})
                Prop(Seat,Piping,-21.4,End*31.42,4.3,54.9,.42,.64);
            Ticket=Group(At(-45.7,-433.6,100.8));
            Prop(Ticket,TicketBlue,0,0,0,22.3,33.5,.8);
            Prop(Ticket,Ink,0,-6.7,.6,17.5,2.2,.38);
            for(int J=0;J<6;++J)
                Prop(Ticket,J==4?Ink:Jade,-7.1+2.8*J,5.3,.6,.8,6.3,.38);
            for(int J=0;J<7;++J)
                Prop(Ticket,TicketBlue,-9.6+3.2*J,17.05,0,2.25,.92,.67);
            Ticket->SetRelativeRotation(FRotator(0,-7.678,0));

            // The credit is an independent title card over the image area.
            // Its position preserves the original header and print markings.
            Title=Group(At(400,-463.46,184.3));
            Prop(Title,Ink,0,0,0,250,.38,112.6);
            const auto Letter=[&](const TCHAR* Copy,double Z,float Size,FColor Tint){
                auto* Part=NewObject<UTextRenderComponent>(Pawn);
                Fit(Part,Title);
                Part->SetCollisionEnabled(ECollisionEnabled::NoCollision);
                Part->SetCanEverAffectNavigation(false);
                Part->SetCastShadow(false);
                Part->SetRelativeLocationAndRotation(FVector(0,.4,Z),FRotator(0,90,0));
                Part->SetHorizontalAlignment(EHorizTextAligment::EHTA_Center);
                Part->SetVerticalAlignment(EVerticalTextAligment::EVRTA_TextCenter);
                Part->SetWorldSize(Size);
                Part->SetTextRenderColor(Tint);
                Part->SetText(FText::FromString(Copy));
                Part->RegisterComponent();
            };
            Letter(TEXT("EDITED BY"),13,9.f,FColor(200,211,179));
            Letter(TEXT("MILES VEGA"),-10,16.3f,FColor(255,223,163));
            Title->SetVisibility(false,true);

            const auto Light=[&](double X,double Y,double Z,FLinearColor Tint,float Power,float Radius,bool Shadow=false){
                auto* Part=NewObject<UPointLightComponent>(Pawn);
                Fit(Part,Root);
                Part->SetRelativeLocation(At(X,Y,Z));
                Part->SetCastShadows(Shadow);
                Part->SetAttenuationRadius(Radius);
                Part->SetLightColor(Tint);
                Part->SetIntensity(Power);
                Part->RegisterComponent();
                return Part;
            };
            const FLinearColor Warm(1,.54f,.19f),Cool(.34f,.76f,1.f);
            Light(0,94,315,Warm,2320,500);
            for(int I=0;I<2;++I)
                DoorLamp[I]=Light(I?137.:-137.,-9,201,FLinearColor(.09f,.9f,.72f),93,184);
            Light(-434,-364,271,Warm,1430,356);
            Light(55,-396,245,FLinearColor(1,.71f,.43f),1730,416,true);
            Light(-117,-627,237,FLinearColor(1,.166f,.061f),771,279);
            Light(551,-515,197,Warm,538,258);
            House=Light(0,-147,283,Warm,940,563);
            Viewer=Light(-381,-411,165,Warm,86,130);
            Bounce=Light(380,-395,192,Cool,490,339);
            Projector=NewObject<USpotLightComponent>(Pawn);
            Fit(Projector,Root);
            Projector->SetCastShadows(false);
            Projector->SetLightColor(FLinearColor(.77f,.92f,1.f));
            Projector->SetInnerConeAngle(15.f);
            Projector->SetOuterConeAngle(29.f);
            Projector->SetAttenuationRadius(536.f);
            Projector->SetVolumetricScatteringIntensity(.76f);
            Aim(0.);
            Projector->SetIntensity(920);
            Projector->RegisterComponent();
            Built=true;
            return true;
        }

        void Update(double T,double X,double Y,bool AtStreet,int Prior,int Track,int Decision,
                    bool Talking,bool Stayed,bool TicketDecided,bool Credit)
        {
            if(!Built)return;
            const bool Close=AtStreet&&FMath::Abs(X-Centre)<1100&&FMath::Abs(Y-Front+12.)<1200;
            const bool First=LastTime<0.||T<LastTime;
            const double Dt=First?0.:FMath::Clamp(T-LastTime,0.,.1);
            LastTime=T;
            const double Slide=DoorOffset(X,Y,AtStreet);
            if(Slide!=Offset){
                const double Open=(Slide-67.5)/135.6;
                for(int I=0;I<2;++I){
                    Leaf[I]->SetRelativeLocation(At(I?Slide:-Slide,-Works75::Track,0));
                    DoorLamp[I]->SetIntensity(static_cast<float>(93.+135.*Open));
                }
                Offset=Slide;
            }
            Post(Prior);
            const bool Taken=TicketDecided&&Stayed;
            const bool Folded=TicketDecided&&!Stayed;
            const double SeatTarget=Folded?1.:0.,TicketTarget=Taken?1.:0.;
            const bool Snap=First||!Close||!Nearby;
            if(SeatAmount!=SeatTarget){
                SeatAmount=Snap?SeatTarget:SeatAmount+FMath::Clamp(SeatTarget-SeatAmount,-Dt*1.9,Dt*1.9);
                Seat->SetRelativeRotation(FQuat(FVector::RightVector,1.185*Ease(SeatAmount)));
            }
            if(TicketAmount!=TicketTarget){
                TicketAmount=Snap?TicketTarget:TicketAmount+FMath::Clamp(TicketTarget-TicketAmount,-Dt*2.7,Dt*2.7);
                const double K=Ease(TicketAmount);
                Ticket->SetRelativeLocationAndRotation(At(-45.7+18.*K,-433.6,100.8+.38*std::sin(K*3.141592654)),
                                                       FRotator(0,-7.678+44.348*K,0));
            }
            if(LastDecision!=Decision){
                House->SetIntensity(Decision==1?540.f:Decision==2?1210.f:Decision==3?420.f:940.f);
                LastDecision=Decision;
            }
            const Image Mode=PrintFor(Track,Decision);
            const bool Running=Mode<=Masked;
            // One atlas per privacy treatment. Never expose a wide frame
            // between a masked cut and the next scroll of the take-up reel.
            const int Cell=Running&&Close?static_cast<int>(std::fmod(T*12.,64.)):0;
            const bool CreditVisible=Running&&Close&&Credit&&(Decision==1||Decision==2)&&Cell>=54;
            if(ShowingCredit!=CreditVisible){
                ShowingCredit=CreditVisible;
                Title->SetVisibility(ShowingCredit,true);
            }
            const bool Changed=Shown!=Mode||Close!=Nearby;
            Display(Mode,Cell);
            if(Changed||First){
                Bounce->SetIntensity(Running?490.f:20.f);
                Projector->SetIntensity(Running?920.f:0.f);
                Viewer->SetIntensity(Running?86.f:0.f);
                Aim(0.);
                if(!Close)Miles->SetRelativeLocationAndRotation(At(0,-575,0),FRotator(0,0,0));
            }
            Nearby=Close;
            if(!Close)return;
            // The baked portrait is a static mesh. Turn the whole performer
            // toward the counter without changing his proportions or floor.
            const double Toward=FMath::Clamp(-FMath::RadiansToDegrees(FMath::Atan2(X-Centre,Y-Front+575.)),-16.,16.);
            const double Turn=(Talking?.72:.36)*Toward+1.25*std::sin(T*.93);
            const double Lean=.34*std::sin(T*1.53)+(Talking?-.74+.36*std::sin(T*4.6):0.);
            Miles->SetRelativeRotation(FRotator(0,Turn,Lean));
            if(!Running)return;
            Spool[0]->SetRelativeRotation(FRotator(FMath::RadiansToDegrees(std::fmod(T*.67,6.283185307)),0,0));
            Spool[1]->SetRelativeRotation(FRotator(FMath::RadiansToDegrees(std::fmod(T*.796,6.283185307)),0,0));
            const double Ripple=1.+.023*std::sin(T*12.31)+.014*std::sin(T*7.17);
            Projector->SetIntensity(static_cast<float>(920.*Ripple));
            Bounce->SetIntensity(static_cast<float>(490.*Ripple));
            Aim(T);
        }

    private:
        void Aim(double T)
        {
            const FVector Source=At(400,-237,373);
            const FVector Target=At(400+1.27*std::sin(T*2.43),-464,184.3+.59*std::sin(T*4.6));
            Projector->SetRelativeLocationAndRotation(Source,(Target-Source).Rotation());
        }

        void Post(int Prior)
        {
            const int Status=Prior>=1&&Prior<=4?Prior:0;
            if(Posted==Status)return;
            Notice->SetTextureParameterValue(TEXT("Panel"),Images[Pending+Status].Get());
            Posted=Status;
        }

        void Display(Image Mode,int Cell)
        {
            const bool Atlas=Mode<=Masked;
            if(Shown!=Mode){
                Screen->SetTextureParameterValue(TEXT("Panel"),Images[Mode].Get());
                Screen->SetScalarParameterValue(TEXT("UScale"),Atlas?511.f/4096.f:1.f);
                Screen->SetScalarParameterValue(TEXT("VScale"),Atlas?287.f/2304.f:1.f);
                Frame=-1;
                Shown=Mode;
            }
            if(Frame==Cell)return;
            // Atlas row zero is at the top. Sample only texel centres,
            // including the final cell at the opposite corner of the print.
            const float U=Atlas?static_cast<float>(Cell%8)/8.f+.5f/4096.f:0.f;
            const float V=Atlas?static_cast<float>(Cell/8)/8.f+.5f/2304.f:0.f;
            Screen->SetScalarParameterValue(TEXT("UOffset"),U);
            Screen->SetScalarParameterValue(TEXT("VOffset"),V);
            Frame=Cell;
        }
    };
}
