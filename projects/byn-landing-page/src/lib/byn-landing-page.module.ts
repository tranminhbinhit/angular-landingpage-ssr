import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { BynLpBoxCountdownComponent } from './components/byn-lp-box-countdown/byn-lp-box-countdown.component';
import { BynLpBoxActiveCustomerComponent } from './components/byn-lp-box-active-customer/byn-lp-box-active-customer.component';
import { BynLpBoxCommentComponent } from './components/byn-lp-box-comment/byn-lp-box-comment.component';
import { BynLpBoxFormComponent } from './components/byn-lp-box-form/byn-lp-box-form.component';
import { BynLpBoxProductDetailComponent } from './components/byn-lp-box-product-detail/byn-lp-box-product-detail.component';
import { BynLpBoxProductComponent } from './components/byn-lp-box-product/byn-lp-box-product.component';
import { BynLpBoxReviewComponent } from './components/byn-lp-box-review/byn-lp-box-review.component';
import { BynLpBoxStepComponent } from './components/byn-lp-box-step/byn-lp-box-step.component';
import { BynLpBoxTimelineComponent } from './components/byn-lp-box-timeline/byn-lp-box-timeline.component';
import { BynLpBoxNewsLeftRightComponent } from './components/byn-lp-box-news-left-right/byn-lp-box-news-left-right.component';
import { PipeModule } from './pipes/pipe.module';
import { BynLpBoxTableComponent } from './components/byn-lp-box-table/byn-lp-box-table.component';
import { LandingPageDetailComponent } from './landing-page-detail/landing-page-detail.component';
import { BynLoadingLinearComponent } from './components/byn-loading-linear/byn-loading-linear.component';
import { BynImageListViewComponent } from './components/byn-image-list-view/byn-image-list-view.component';
import { BynLpBoxHeaderComponent } from './components/byn-lp-box-header/byn-lp-box-header.component';
import { BynLpBoxOrderDetailComponent } from './components/byn-lp-box-order-detail/byn-lp-box-order-detail.component';
import { BynPopupComponent } from './components/byn-popup/byn-popup.component';
import { NotificationComponent } from './components/byn-notification/byn-notification.component';
import { BynPopupImageViewerComponent } from './components/byn-popup-image-viewer/byn-popup-image-viewer.component';
import { BynLpBoxImageGirdComponent } from './components/byn-lp-box-image-gird/byn-lp-box-image-gird.component';
import { BynLpBoxBannerComponent } from './components/byn-lp-box-banner/byn-lp-box-banner.component';
import { BynLpBoxCustomComponent } from './components/byn-lp-box-custom/byn-lp-box-custom.component';
import { BynViewHtmlComponent } from './components/byn-view-html/byn-view-html.component';
import { BynCoreModule } from 'byn-core';
import { BynLoadingComponent } from './components/byn-loading/byn-loading.component';


@NgModule({
  declarations: [
    BynLpBoxCountdownComponent,
    BynLpBoxActiveCustomerComponent,
    BynLpBoxCommentComponent,
    BynLpBoxFormComponent,
    BynLpBoxProductDetailComponent,
    BynLpBoxProductComponent,
    BynLpBoxReviewComponent,
    BynLpBoxStepComponent,
    BynLpBoxTimelineComponent,
    BynLpBoxNewsLeftRightComponent,
    BynLpBoxTableComponent,
    LandingPageDetailComponent,
    BynLoadingLinearComponent,
    BynLoadingComponent,
    BynImageListViewComponent,
    BynLpBoxHeaderComponent,
    BynLpBoxOrderDetailComponent,
    BynPopupComponent,
    NotificationComponent,
    BynPopupImageViewerComponent,
    BynLpBoxImageGirdComponent,
    BynLpBoxBannerComponent,
    BynLpBoxCustomComponent,
    BynViewHtmlComponent
  ],
  imports: [
    CommonModule,
    PipeModule
  ],
  exports: [
    BynLpBoxCountdownComponent,
    BynLpBoxActiveCustomerComponent,
    BynLpBoxCommentComponent,
    BynLpBoxFormComponent,
    BynLpBoxProductDetailComponent,
    BynLpBoxProductComponent,
    BynLpBoxReviewComponent,
    BynLpBoxStepComponent,
    BynLpBoxTimelineComponent,
    BynLpBoxNewsLeftRightComponent,
    BynLpBoxTableComponent,
    LandingPageDetailComponent,
    BynLoadingLinearComponent,
    BynLoadingComponent,
    BynImageListViewComponent,
    BynLpBoxHeaderComponent,
    BynLpBoxOrderDetailComponent,
    BynPopupComponent,
    NotificationComponent,
    BynPopupImageViewerComponent,
    BynLpBoxImageGirdComponent,
    BynLpBoxBannerComponent,
    BynLpBoxCustomComponent,
    BynViewHtmlComponent
  ]
})
export class BynLandingPageModule { }
