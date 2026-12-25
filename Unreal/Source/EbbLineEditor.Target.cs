using UnrealBuildTool;

public class EbbLineEditorTarget : TargetRules
{
    public EbbLineEditorTarget(TargetInfo Target) : base(Target)
    {
        Type = TargetType.Editor;
        DefaultBuildSettings = BuildSettingsVersion.V5;
        IncludeOrderVersion = EngineIncludeOrderVersion.Unreal5_4;
        ExtraModuleNames.Add("Ebb");
    }
}
