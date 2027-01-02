import React from "react";
import { Composition, Still } from "remotion";
import { BridgeShort, BRIDGE_FRAMES } from "./videos/bridge/Bridge";
import { CowsShort, COWS_FRAMES } from "./videos/cows/Cows";
import { WombatShort, WOMBAT_FRAMES } from "./videos/wombat/Wombat";
import { BeerFloodShort, BEERFLOOD_FRAMES } from "./videos/beerflood/BeerFlood";
import { PistolShrimpShort, PISTOLSHRIMP_FRAMES } from "./videos/pistolshrimp/PistolShrimp";
import { MritakShort, MRITAK_FRAMES, MritakCover } from "./videos/mritak/Mritak";
import { RatTailsShort, RATTAILS_FRAMES, RatTailsCover } from "./videos/rattails/RatTails";
import { EmuWarShort, EMUWAR_FRAMES, EmuWarCover } from "./videos/emuwar/EmuWar";
import { EiffelShort, EIFFEL_FRAMES, EiffelCover } from "./videos/eiffel/Eiffel";
import { SocksShort, SOCKS_FRAMES, SocksCover } from "./videos/socks/Socks";
import { BorrowShort, BORROW_FRAMES, BorrowCover } from "./videos/borrow/Borrow";
import { ActingTest, ACTINGTEST_FRAMES } from "./videos/actingtest/ActingTest";
import { ColdphoneShort, COLDPHONE_FRAMES, ColdphoneCover } from "./videos/coldphone/Coldphone";
import { BreadShort, BREAD_FRAMES, BreadCover } from "./videos/bread/Bread";
import { AcwinterShort, ACWINTER_FRAMES, AcwinterCover } from "./videos/acwinter/Acwinter";
import { AlienzooShort, AlienzooSpaceShort, ALIENZOO_FRAMES, AlienzooCover } from "./videos/alienzoo/Alienzoo";
import { CoinedgeShort, COINEDGE_FRAMES, CoinedgeCover } from "./videos/coinedge/Coinedge";
import { SnowcaveShort, SNOWCAVE_FRAMES, SnowcaveCover } from "./videos/snowcave/Snowcave";
import { EyecowsShort, EYECOWS_FRAMES, EyecowsCover } from "./videos/eyecows/Eyecows";
import { WetphoneShort, WETPHONE_FRAMES, WetphoneCover } from "./videos/wetphone/Wetphone";
import { StarterShort, STARTER_FRAMES } from "./videos/starter/Starter";
import { CharacterActingBench, ACTINGBENCH_FRAMES, CharacterActingFocus, ACTINGFOCUS_FRAMES, CharacterWalkValidation, WALKVAL_FRAMES } from "./videos/actingbench/ActingBench";
import { EggdropShort, EGGDROP_FRAMES } from "./videos/eggdrop/Eggdrop";
import { WhisperShort, WHISPER_FRAMES } from "./videos/whisper/Whisper";
import { BoulderShort, BOULDER_FRAMES } from "./videos/boulder/Boulder";
import { GRAVES_FRAMES, GravesShort } from "./videos/graves/Graves";
import { DONKEY_FRAMES, DonkeyShort } from "./videos/donkey/Donkey";
import { PENGUINS_FRAMES, PenguinsShort } from "./videos/penguins/Penguins";
import { SHEEPDAM_FRAMES, SheepdamShort } from "./videos/sheepdam/SheepDam";
import { SHEEPDAM2_FRAMES, Sheepdam2Short } from "./videos/sheepdam2/SheepDam2";
import { MONEYPOT_FRAMES, MoneypotShort } from "./videos/moneypot/Moneypot";
import { CARRIED_FRAMES, CarriedCover, CarriedShort } from "./videos/carried/Carried";
import { BUTTERWINDOWS_FRAMES, ButterwindowsCover, ButterwindowsShort } from "./videos/butterwindows/Butterwindows";
import { TOAST_FRAMES, ToastShort } from "./videos/toast/Toast";
import { UMBRELLA_FRAMES, UmbrellaShort } from "./videos/umbrella/Umbrella";
import { DOLPHINS_FRAMES, DolphinsShort } from "./videos/dolphins/Dolphins";
import { GOAT_FRAMES, GoatShort } from "./videos/goat/Goat";
import { SoupbarsShort, SOUPBARS_FRAMES } from "./videos/soupbars/Soupbars";
import { VisualBenchNew, VisualBenchOld, VISUALBENCH_FRAMES } from "./videos/visualbench/VisualBench";
import { WetphoneRelit, WETPHONERELIT_FRAMES } from "./videos/wetphonerelit/WetphoneRelit";
import { LookTest, LOOKTEST_FRAMES } from "./videos/looktest/LookTest";
import { ClapsShort, CLAPS_FRAMES, ClapsCover } from "./videos/claps/Claps";
import { SticksShort, STICKS_FRAMES, SticksCover } from "./videos/sticks/Sticks";

// One <Composition> per short. Copy src/videos/bridge to src/videos/<name> and register it here.
export const Root: React.FC = () => (
  <>
    <Composition id="LookTest" component={LookTest} durationInFrames={LOOKTEST_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="BridgeShort" component={BridgeShort} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="CowSpiesShort" component={CowsShort} durationInFrames={COWS_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="WombatCubesShort" component={WombatShort} durationInFrames={WOMBAT_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="BeerFloodShort" component={BeerFloodShort} durationInFrames={BEERFLOOD_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="PistolShrimpShort" component={PistolShrimpShort} durationInFrames={PISTOLSHRIMP_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="MritakShort" component={MritakShort} durationInFrames={MRITAK_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="RatTailsShort" component={RatTailsShort} durationInFrames={RATTAILS_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="RatTailsCover" component={RatTailsCover} width={1080} height={1920} />
    <Composition id="EmuWarShort" component={EmuWarShort} durationInFrames={EMUWAR_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="EmuWarCover" component={EmuWarCover} width={1080} height={1920} />
    <Composition id="EiffelShort" component={EiffelShort} durationInFrames={EIFFEL_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="EiffelCover" component={EiffelCover} width={1080} height={1920} />
    <Composition id="SocksShort" component={SocksShort} durationInFrames={SOCKS_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="SocksCover" component={SocksCover} width={1080} height={1920} />
    <Composition id="BorrowShort" component={BorrowShort} durationInFrames={BORROW_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="BorrowCover" component={BorrowCover} width={1080} height={1920} />
    <Composition id="ColdphoneShort" component={ColdphoneShort} durationInFrames={COLDPHONE_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="ColdphoneCover" component={ColdphoneCover} width={1080} height={1920} />
    <Composition id="BreadShort" component={BreadShort} durationInFrames={BREAD_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="BreadCover" component={BreadCover} width={1080} height={1920} />
    <Composition id="AcwinterShort" component={AcwinterShort} durationInFrames={ACWINTER_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="AcwinterCover" component={AcwinterCover} width={1080} height={1920} />
    <Composition id="AlienzooShort" component={AlienzooShort} durationInFrames={ALIENZOO_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="AlienzooSpace" component={AlienzooSpaceShort} durationInFrames={ALIENZOO_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="AlienzooCover" component={AlienzooCover} width={1080} height={1920} />
    <Composition id="CoinedgeShort" component={CoinedgeShort} durationInFrames={COINEDGE_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="CoinedgeCover" component={CoinedgeCover} width={1080} height={1920} />
    <Composition id="SnowcaveShort" component={SnowcaveShort} durationInFrames={SNOWCAVE_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="SnowcaveCover" component={SnowcaveCover} width={1080} height={1920} />
    <Composition id="EyecowsShort" component={EyecowsShort} durationInFrames={EYECOWS_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="EyecowsCover" component={EyecowsCover} width={1080} height={1920} />
    <Composition id="WetphoneShort" component={WetphoneShort} durationInFrames={WETPHONE_FRAMES} fps={30} width={1080} height={1920} />
    {/* template for new shorts on the shared renderer (videos/starter/README.md) */}
    <Composition id="StarterShort" component={StarterShort} durationInFrames={STARTER_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="CharacterActingBench" component={CharacterActingBench} durationInFrames={ACTINGBENCH_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="CharacterActingFocus" component={CharacterActingFocus} durationInFrames={ACTINGFOCUS_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="CharacterWalkValidation" component={CharacterWalkValidation} durationInFrames={WALKVAL_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="EggdropShort" component={EggdropShort} durationInFrames={EGGDROP_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="WhisperShort" component={WhisperShort} durationInFrames={WHISPER_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="BoulderShort" component={BoulderShort} durationInFrames={BOULDER_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="GravesShort" component={GravesShort} durationInFrames={GRAVES_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="DonkeyShort" component={DonkeyShort} durationInFrames={DONKEY_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="PenguinsShort" component={PenguinsShort} durationInFrames={PENGUINS_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="SheepdamShort" component={SheepdamShort} durationInFrames={SHEEPDAM_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Sheepdam2Short" component={Sheepdam2Short} durationInFrames={SHEEPDAM2_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="MoneypotShort" component={MoneypotShort} durationInFrames={MONEYPOT_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="CarriedShort" component={CarriedShort} durationInFrames={CARRIED_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="CarriedCover" component={CarriedCover} width={1080} height={1920} />
    <Composition id="ButterwindowsShort" component={ButterwindowsShort} durationInFrames={BUTTERWINDOWS_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="ButterwindowsCover" component={ButterwindowsCover} width={1080} height={1920} />
    <Composition id="UmbrellaShort" component={UmbrellaShort} durationInFrames={UMBRELLA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="DolphinsShort" component={DolphinsShort} durationInFrames={DOLPHINS_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="GoatShort" component={GoatShort} durationInFrames={GOAT_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ToastShort" component={ToastShort} durationInFrames={TOAST_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="SoupbarsShort" component={SoupbarsShort} durationInFrames={SOUPBARS_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="WetphoneCover" component={WetphoneCover} width={1080} height={1920} />
    <Composition id="ClapsShort" component={ClapsShort} durationInFrames={CLAPS_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="ClapsCover" component={ClapsCover} width={1080} height={1920} />
    <Composition id="SticksShort" component={SticksShort} durationInFrames={STICKS_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="SticksCover" component={SticksCover} width={1080} height={1920} />
    {/* look benchmark (visual-quality overhaul, phase 2): the same shots in the new and the current renderer */}
    <Composition id="VisualBenchNew" component={VisualBenchNew} durationInFrames={VISUALBENCH_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="VisualBenchOld" component={VisualBenchOld} durationInFrames={VISUALBENCH_FRAMES} fps={30} width={1080} height={1920} />
    {/* regression: the published wet-phone short through the shared stylized renderer (videos/wetphone untouched) */}
    <Composition id="WetphoneRelit" component={WetphoneRelit} durationInFrames={WETPHONERELIT_FRAMES} fps={30} width={1080} height={1920} />
    {/* acting test for the shared character rig (src/shared/actor), flat 2D, no voice */}
    <Composition id="ActingTest" component={ActingTest} durationInFrames={ACTINGTEST_FRAMES} fps={30} width={1080} height={1920} />
    <Still id="MritakCover" component={MritakCover} width={1080} height={1920} />
  </>
);
