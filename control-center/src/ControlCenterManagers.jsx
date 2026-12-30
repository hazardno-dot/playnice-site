import React, { lazy, Suspense, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import DraftManager from "./DraftManager";
import InlineValidationBridge from "./InlineValidationBridge";
import ProductBulkPasteBridge from "./ProductBulkPasteBridge";
import ProductMediaUploadBridge from "./ProductMediaUploadBridge";
import ProductMediaReplaceBridge from "./ProductMediaReplaceBridge";
import ProductMediaStatusBridge from "./ProductMediaStatusBridge";
import DiscoveryBulkPasteBridge from "./DiscoveryBulkPasteBridge";
import ControlledApplyManager from "./ControlledApplyManager";
import ProductWorkflowBridge from "./ProductWorkflowBridge";
import ProductWorkflowAdvanceBridge from "./ProductWorkflowAdvanceBridge";
import ProductCatalogCountBridge from "./ProductCatalogCountBridge";
import ProductCardCopyAuditBridge from "./ProductCardCopyAuditBridge";
import JournalManager from "./JournalManager";
import JournalApplyManager from "./JournalApplyManager";
import NotesManager from "./NotesManager";
import NoteMediaUploadBridge from "./NoteMediaUploadBridge";
import NoteApplyManager from "./NoteApplyManager";
import NoteWorkflowAdvanceBridge from "./NoteWorkflowAdvanceBridge";
import AnalyticsManager from "./AnalyticsManager";
import ScentRequestsManager from "./ScentRequestsManager";
import JournalFeedbackManager from "./JournalFeedbackManager";
import WorkflowManager from "./WorkflowManager";
import SiteHealthManager from "./SiteHealthManager";
import SiteHealthOverviewBridge from "./SiteHealthOverviewBridge";
import BrowserQaSiteHealthBridge from "./BrowserQaSiteHealthBridge";
import BrowserQaOverviewBridge from "./BrowserQaOverviewBridge";
import HeroManager from "./HeroManager";
import HeroMediaUploadBridge from "./HeroMediaUploadBridge";
import HeroReviewBridge from "./HeroReviewBridge";
import HeroApplyBridge from "./HeroApplyBridge";
import ExhibitionManager from "./ExhibitionManager";
import AnnouncementManager from "./AnnouncementManager";
import CommerceShippingManager from "./CommerceShippingManager";
import OrdersManager from "./OrdersManager";
import SocialManager from "./SocialManager";
import SocialInboxManager from "./SocialInboxManager";
import SocialMediaOverrideBridge from "./SocialMediaOverrideBridge";
import SocialReadinessBridge from "./SocialReadinessBridge";
import SocialInstagramTestPublishBridge from "./SocialInstagramTestPublishBridge";
import SocialFacebookTestPublishBridge from "./SocialFacebookTestPublishBridge";
import SocialInstagramStoryTestPublishBridge from "./SocialInstagramStoryTestPublishBridge";
import MetaConnectionBridge from "./MetaConnectionBridge";
import "./header-layout.css";
import "./social-dry-run.css";

const SignatureBulkStudio = lazy(() => import("./SignatureBulkStudio"));

export default function ControlCenterManagers() {
  const [slots, setSlots] = useState({ draft: null, apply: null });

  useEffect(() => {
    const topbar = document.querySelector(".main-stage .topbar");
    const mainStage = document.querySelector(".main-stage");
    const actions = topbar?.querySelector(".topbar-actions");
    const noPublish = actions?.querySelector(".read-only-badge") || topbar?.querySelector(".read-only-badge");
    if (!topbar || !mainStage || !actions || !noPublish) return;

    let draftSlot = actions.querySelector("#draft-manager-trigger-slot");
    if (!draftSlot) {
      draftSlot = document.createElement("div");
      draftSlot.id = "draft-manager-trigger-slot";
      draftSlot.className = "draft-manager-trigger-slot";
      actions.insertBefore(draftSlot, noPublish);
    }

    const applySlot = mainStage.querySelector("#controlled-apply-slot");
    if (!applySlot) return;

    setSlots({ draft: draftSlot, apply: applySlot });
  }, []);

  useEffect(() => {
    const nav = document.querySelector(".cc-navigation");
    const mainStage = document.querySelector(".main-stage");
    if (!nav || !mainStage) return;

    let scrollFrame = 0;
    const resetModuleScroll = () => {
      const reset = () => {
        window.scrollTo({ top: 0, left: 0, behavior: "auto" });
        document.documentElement.scrollTop = 0;
        document.body.scrollTop = 0;
        mainStage.scrollTop = 0;
        mainStage.scrollLeft = 0;
      };
      reset();
      if (scrollFrame) window.cancelAnimationFrame(scrollFrame);
      scrollFrame = window.requestAnimationFrame(() => { scrollFrame = 0; reset(); });
    };

    const handleNavigationClick = (event) => {
      const button = event.target.closest("button");
      if (!button || !nav.contains(button)) return;
      resetModuleScroll();
    };
    nav.addEventListener("click", handleNavigationClick, true);

    return () => {
      nav.removeEventListener("click", handleNavigationClick, true);
      if (scrollFrame) window.cancelAnimationFrame(scrollFrame);
    };
  }, []);

  const [productsVisible,setProductsVisible]=useState(false);
  useEffect(()=>{
    const stage=document.querySelector(".main-stage");
    if(!stage)return;
    const sync=()=>setProductsVisible(stage.querySelector(".topbar h1")?.textContent?.trim()==="Products");
    sync();
    const heading=stage.querySelector(".topbar h1");
    if(!heading)return;
    const observer=new MutationObserver(sync);
    observer.observe(heading,{childList:true,subtree:true,characterData:true});
    return()=>observer.disconnect();
  },[]);
  return <>
    {slots.draft ? createPortal(<DraftManager />, slots.draft) : <DraftManager />}
    <InlineValidationBridge />
    <ProductMediaUploadBridge />
    <ProductMediaReplaceBridge />
    <ProductMediaStatusBridge />
    <ProductBulkPasteBridge />
    <DiscoveryBulkPasteBridge />
    <ProductWorkflowBridge />
    <ProductWorkflowAdvanceBridge />
    <ProductCatalogCountBridge />
    <ProductCardCopyAuditBridge />
    <HeroManager />
    <HeroMediaUploadBridge />
    <HeroReviewBridge />
    <HeroApplyBridge />
    <ExhibitionManager />
    <AnnouncementManager />
    <CommerceShippingManager />
    <OrdersManager />
    <SocialManager />
    <SocialInboxManager />
    <SocialMediaOverrideBridge />
    <SocialReadinessBridge />
    <SocialInstagramTestPublishBridge />
    <SocialFacebookTestPublishBridge />
    <SocialInstagramStoryTestPublishBridge />
    <MetaConnectionBridge />
    <JournalManager />
    <JournalApplyManager />
    <NotesManager />
    <NoteMediaUploadBridge />
    <NoteApplyManager />
    <NoteWorkflowAdvanceBridge />
    <AnalyticsManager />
    <ScentRequestsManager />
    <JournalFeedbackManager />
    <WorkflowManager />
    <SiteHealthManager />
    <SiteHealthOverviewBridge />
    <BrowserQaSiteHealthBridge />
    <BrowserQaOverviewBridge />
    {slots.apply ? createPortal(<><ControlledApplyManager />{productsVisible && <Suspense fallback={<div role="status">Loading Signature Studio…</div>}><SignatureBulkStudio /></Suspense>}</>, slots.apply) : <ControlledApplyManager />}
  </>;
}