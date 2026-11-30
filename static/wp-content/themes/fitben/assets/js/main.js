;(function ($) {

    "use strict";

    /* ===================
     Page reload
     ===================== */
    var scroll_top;
    var window_height;
    var window_width;
    var scroll_status = '';
    var lastScrollTop = 0;
    $(window).on('load', function () {
        $(".cms-loader").fadeOut("slow");
        window_width = $(window).width();
        fitben_col_offset();
        fitben_item_sameheight();
        fitben_header_sticky();
        fitben_menu_mobile();
        fitben_rtl();
        fitben_scroll_to_top();
    });
    $(window).on('resize', function () {
        window_width = $(window).width();
        fitben_col_offset();
        fitben_item_sameheight();
        fitben_header_sticky();
        fitben_menu_mobile();
    });

    $(window).on('scroll', function () {
        scroll_top = $(window).scrollTop();
        window_height = $(window).height();
        window_width = $(window).width();
        if (scroll_top < lastScrollTop) {
            scroll_status = 'up';
        } else {
            scroll_status = 'down';
        }
        lastScrollTop = scroll_top;
        fitben_header_sticky();
        fitben_scroll_to_top();
    });

    $(document).ready(function () {

        /* =================
         Menu Dropdown
         =================== */
        var $menu = $('.main-navigation');
        $menu.find('ul.sub-menu > li').each(function () {
            var $submenu = $(this).find('>ul');
            if ($submenu.length == 1) {
                $(this).hover(function () {
                    if ($submenu.offset().left + $submenu.width() > $(window).width()) {
                        $submenu.addClass('back');
                    } else if ($submenu.offset().left < 0) {
                        $submenu.addClass('back');
                    }
                }, function () {
                    $submenu.removeClass('back');
                });
            }
        });
        $('#pagetitle').parent().find('.header-layout1 #headroom').addClass('offset-down-on');
        /* =================
         Menu Mobile
         =================== */
        $("#main-menu-mobile .open-menu").on('click', function () {
            $(this).toggleClass('opened');
            $('#site-navigation').toggleClass('navigation-open');
        })

        /* ===================
         Form Toggle
         ===================== */
        $('.h-btn-form').click(function (e) {
            e.preventDefault();
            $('.cms-modal-contact-form').removeClass('remove').toggleClass('open');
        });
        $('.cms-close').click(function (e) {
            e.preventDefault();
            $(this).parent().addClass('remove').removeClass('open');
            $(this).parents('.cms-modal').addClass('remove').removeClass('open');
        });
        $(document).on('click', function (e) {
            if (e.target.className == 'cms-modal cms-modal-contact-form open')
                $('.cms-modal-contact-form').removeClass('open').addClass('remove');
        });

        /* ===================
         Search Toggle
         ===================== */
        $('.h-btn-search').click(function (e) {
            e.preventDefault();
            $('.cms-modal-search-form').removeClass('remove').toggleClass('open');
        });
        $('.cms-close-search').click(function (e) {
            e.preventDefault();
            $(this).parents('.cms-modal').addClass('remove').removeClass('open');
        });
        $(document).on('click','.cms-modal-search-form', function (e) {
            var _this = $(this);
            if($(e.target).attr('class') === "cms-modal cms-modal-search-form open"){
                _this.addClass('remove').removeClass('open');
            }
        });
        /* ===================
         Cart Toggle
         ===================== */
        $('.open-cart').on('click',function(e){
            e.preventDefault();
            $('.widget_shopping_cart_content').toggleClass('active');
        });
        /* Video 16:9 */
        $('.entry-video iframe').each(function () {
            var v_width = $(this).width();

            v_width = v_width / (16 / 9);
            $(this).attr('height', v_width + 35);
        });
        /* Images Light Box - Gallery:True */
        $('.images-light-box').each(function () {
            $(this).magnificPopup({
                delegate: 'a.light-box',
                type: 'image',
                gallery: {
                    enabled: true
                },
                mainClass: 'mfp-fade',
            });
        });

        $('.image-light-box').each(function () {
            $(this).magnificPopup({
                delegate: 'a.light-box',
                type: 'image',
                gallery: {
                    enabled: false
                },
                mainClass: 'mfp-fade',
            });
        });

        /* Video Light Box */
        $('.cms-video-button, .btn-video').magnificPopup({
            type: 'iframe',
            mainClass: 'mfp-fade',
            removalDelay: 160,
            preloader: false,

            fixedContentPos: false
        });

        $(".cms-gallery-slider-wrap .slider-button").on('click', function () {
            $(this).parents('.cms-gallery-slider-wrap').toggleClass('hide-thumb');
            $(this).parents('.cms-gallery-slider-wrap').find('.thumbs').slideToggle();
        });
        $(".button-share .btn").on('click', function () {
            $(this).parent().toggleClass('opened');
        });
        $(".button-share .social-close i").on('click', function () {
            $(this).parents('.button-share').removeClass('opened');
        });
        $(".post-type-button .button-gallery").click(function () {
            $(".single-portfolio .cms-gallery-slider-wrap .owl-item.active .light-box").trigger("click");
        });
        $(".single-portfolio-general-construction .cms-image-gallery.layout-grid").parents("#content").find('.view-gallery').addClass('opened');
        $(".single-portfolio-general-construction .view-gallery").click(function () {
            $(".single-portfolio-general-construction .cms-image-gallery.layout-grid .grid-item:nth-child(2) .light-box").trigger("click");
        });
        $(".single-service-general-construction .cms-image-gallery.layout-grid").parents("#content").find('.view-gallery').addClass('opened');
        $(".single-service-general-construction .view-gallery").click(function () {
            $(".single-service-general-construction .cms-image-gallery.layout-grid .grid-item:nth-child(2) .light-box").trigger("click");
        });

        // Newsletter
        var email_text = $('.tnp-field-email label').text();
        $('.tnp-field-email label').remove();
        $('.tnp-field-email').find(".tnp-email").each(function (ev) {
            if (!$(this).val()) {
                $(this).attr("placeholder", email_text);
            }
        });
        var firstname_text = $('.tnp-field-firstname label').text();
        $('.tnp-field-firstname label').remove();
        $('.tnp-field-firstname').find(".tnp-firstname").each(function (ev) {
            if (!$(this).val()) {
                $(this).attr("placeholder", firstname_text);
            }
        });
        var lastname_text = $('.tnp-field-lastname label').text();
        $('.tnp-field-lastname label').remove();
        $('.tnp-field-lastname').find(".tnp-lastname").each(function (ev) {
            if (!$(this).val()) {
                $(this).attr("placeholder", lastname_text);
            }
        });
        /* =================
        WooCommerce
        =================== */
        $('#review_form').find("#comment").each(function (ev) {
            if (!$(this).val()) {
                $(this).attr("placeholder", "Your review *");
            }
        });

        $('.widget_product_categories .cat-parent').append('<span class="woo-menu-toggle"><i class="zmdi zmdi-chevron-down"></i></span>');
        $('.woo-menu-toggle').on('click', function () {
            $(this).parent().find('> .children').toggleClass('woo-submenu-open');
            $(this).parent().find('> .children').slideToggle();
        });
        $('.woocommerce-cart-meta').on('click', function () {
            $(this).parent().find('.widget_shopping_cart').toggleClass('cart-open');
        });
        $('.cms-select form').append('<i class="zmdi zmdi-unfold-more"></i>');
        $('.variations select').parent().addClass('cms-select');
        $('.variations .cms-select').append('<i class="zmdi zmdi-unfold-more"></i>');

        $('.vc_tta-panel-title .vc_tta-title-text').append('<i class="vc_tta-controls-icon"></i>');

        /* Post type */
        $(".single-portfolio .trigger-gallery").click(function () {
            $(".single-portfolio .post-type-gallery-item:first-child() .light-box").trigger("click");
        });
        $(".open-gallery").click(function () {
            $(".cms-gallery-slider-wrap .owl-item.active .light-box").trigger("click");
        });

        $(document).find('.portfolio-gallery .owl-arrows-middle-big').on('click', '.owl-next', function (e) {
            var _this = $(this);
            _this.parents('.portfolio-gallery').find('.owl-arrows-hide .owl-next').trigger('click');
        });
        $(document).find('.portfolio-gallery .owl-arrows-middle-big').on('click', '.owl-prev', function (e) {
            var _this = $(this);
            _this.parents('.portfolio-gallery').find('.owl-arrows-hide .owl-prev').trigger('click');
        });

        $(document).find('.owl-carousel .cms-carousel-nav').on('click', '.cms-carousel-next', function (e) {
            var _this = $(this);
            _this.parents('.owl-carousel').find('.owl-nav .owl-next').trigger('click');
        });

        $(document).find('.owl-carousel .cms-carousel-nav').on('click', '.cms-carousel-prev', function (e) {
            var _this = $(this);
            _this.parents('.owl-carousel').find('.owl-nav .owl-prev').trigger('click');
        });

        $(".thumb .item-readmore a").click(function () {
            window.location.href = $(this).attr('href');
        });

        /* ====================
         Scroll To Top
         ====================== */
        $('.scroll-top').click(function () {
            $('html, body').animate({scrollTop: 0}, 800);
            return false;
        });

        /* =================
        Add Class
        =================== */
        $('.wpcf7-select').parent().addClass('wpcf7-menu');
        /* =================
         Row & VC Column Animation
         =================== */
        $('.vc_row.wpb_row.vc_row-fluid').each(function () {
            var vctime = 100;
            var vc_inner = $(this).children().length;
            var _vci = vc_inner - 1;
            $(this).find('> .wpb_animate_when_almost_visible').each(function (index, obj) {
                $(this).css('animation-delay', vctime + 'ms');
                if (_vci === index) {
                    vctime = 100;
                    _vci = _vci + vc_inner;
                } else {
                    vctime = vctime + 100;
                }
            })
        });
        $('.animation-time').each(function () {
            var vctime = 100;
            var vc_inner = $(this).children().length;
            var _vci = vc_inner - 1;
            $(this).find('> .grid-item > .wpb_animate_when_almost_visible').each(function (index, obj) {
                $(this).css('animation-delay', vctime + 'ms');
                if (_vci === index) {
                    vctime = 100;
                    _vci = _vci + vc_inner;
                } else {
                    vctime = vctime + 70;
                }
            });
        });
        $(document).on('click', '.card-header', function () {
            var _parent = $(this).parents('.grid-item');
            _parent.css('z-index', 9999);
            setTimeout(function () {
                _parent.css('z-index', 1);
            }, 800);
            setTimeout(function () {
                $('.filter-item.active').trigger('click');
            }, 400);
        });

        /* =================
         The clicked item should be in center in owl carousel
         =================== */
        var $owl_item = $('.owl-active-click');
        $owl_item.children().each(function (index) {
            $(this).attr('data-position', index);
        });
        $(document).on('click', '.owl-active-click .owl-item > div', function () {
            $owl_item.trigger('to.owl.carousel', $(this).data('position'));
        });

        /* =================
         Move Angled & Overlay for Row VC
         =================== */
        $('.entry-content > .vc_row, .post-type-content > .vc_row, .post-type-content-inner > .vc_row').each(function () {
            var _angled = $(this).find(".cms-angled-wrapper"),
                _row = _angled.parents(".wpb_column");
            _row.after(_angled.clone());
            _angled.remove();

            var _el_overlay = $(this).find(".cms-row-overlay"),
                _row_overlay = _el_overlay.parents(".wpb_column");
            _row_overlay.before(_el_overlay.clone());
            _el_overlay.remove();
            $(this).find(".cms-row-overlay").parent().addClass('vc-row-overlay');

            var _el_divider = $(this).find(".cms-divider-title"),
                _row_divider = _el_divider.parents(".wpb_column");
            _row_divider.before(_el_divider.clone());
            _el_divider.remove();
        });

        $('.cms-history-icon').on('click', function () {
            $(this).addClass('opened');
            $(this).parents('.cms-history-item').find('.cms-history-content').slideToggle();
        });

    });

    /* =================
     Column Absolute
     =================== */
    function fitben_col_offset() {
        var w_vc_row_lg = ($('#content').width() - 1170) / 2;
        if (window_width > 1200) {
            $('.col-offset-right > .vc_column-inner').css('padding-right', w_vc_row_lg + 'px');
            $('.col-offset-left > .vc_column-inner').css('padding-left', w_vc_row_lg + 'px');
            $('.col-offset-right > .col-offset-inner').css('padding-right', w_vc_row_lg + 'px');
            $('.col-offset-left > .col-offset-inner').css('padding-left', w_vc_row_lg + 'px');
        }
    }

    function fitben_header_sticky() {
        var offsetTop = $('#site-header-wrap').outerHeight();
        var h_header = $('.fixed-height').outerHeight();
        var offsetTopAnimation = offsetTop + 200;
        if (scroll_status == 'down' && scroll_top > offsetTopAnimation) {
            $('#headroom').addClass('headroom--down').removeClass('headroom--up');
        }
        if (scroll_status == 'up' && scroll_top > offsetTopAnimation) {
            $('#headroom').addClass('headroom--up').removeClass('headroom--down');
        } else if (scroll_status == 'up' && scroll_top < offsetTopAnimation) {
            $('#headroom').removeClass('headroom--up');
        }
        if (window_width > 992) {
            $('.fixed-height').css({
                'height': h_header
            });
        }
    }

    function fitben_item_sameheight() {
        $('.cms-service-carousel-layout2 .item-holder').matchHeight();
        $('.cms-timeline-carousel .owl-item').matchHeight();
        $('.cms-grid-sameheight .grid-item').matchHeight();
        $('.vc_row-o-equal-height .col-equal-height').matchHeight();
        $('.cms-timeline-carousel').each(function () {
            var h_item_timeline = $(this).find('.owl-item').height();
            var h_item_timeline_wrap = h_item_timeline * 2;
            $(this).find('.owl-stage').css('height', h_item_timeline_wrap + 'px');
            $(this).find('.owl-item:nth-child(even)').css('margin-top', h_item_timeline + 'px');
        });
    }

    function fitben_menu_mobile() {
        if ($(window).width() <= 991) {
            $('.main-navigation li.menu-item-has-children').append('<span class="main-menu-toggle"></span>');
            $('.main-menu-toggle').on('click', function () {
                $(this).parent().find('> .sub-menu').toggleClass('submenu-open');
                $(this).parent().find('> .sub-menu').slideToggle();
            });
        }
    }

    function fitben_rtl() {
        /* =================
        RTL
        =================== */
        if ($('html').attr('dir') == 'rtl') {
            $('[data-vc-full-width="true"]').each(function (i, v) {
                $(this).css('right', $(this).css('left')).css('left', 'auto');
            });
        }
    }

    /* ====================
     Scroll To Top
     ====================== */
    function fitben_scroll_to_top() {
        if (scroll_top < window_height) {
            $('.scroll-top').addClass('off').removeClass('on');
        } else {
            $('.scroll-top').removeClass('off').addClass('on');
        }
    }
    $(document).on('click','.zmdi-search',function(e){$(this).parents('form').submit()});
    $(document).on('click','.fa-search',function(e){$(this).parents('form').submit()});
    $(document).on('click','.fa-search',function(getFocus){
        document.getElementById("searchFocus").focus();
    });
    $(document).on('click','.zmdi-search',function(getFocus){
        document.getElementById("searchFocus").focus();
    });

    var theme = {
        init : function(){
            theme.quantity();
            theme.customCarousel();
            theme.bmiCalculate();
            theme.customProductSearchBtn();
        },
        quantity : function(){
            $('form.cart .quantity').append('<div class="quantity-icon"><i class="zmdi zmdi-chevron-up"></i><i class="zmdi zmdi-chevron-down"></i></div>');
            $('form.woocommerce-cart-form .quantity').append('<div class="quantity-icon"><i class="zmdi zmdi-chevron-up"></i><i class="zmdi zmdi-chevron-down"></i></div>');
            $(document).on('click','.zmdi-chevron-up',function(){
                var number = parseInt($(this).parents('.quantity').find('.qty').val());
                $(this).parents('.quantity').find('.qty').val(number + 1);
            });
            $(document).on('click','.zmdi-chevron-down',function(){
                var number = parseInt($(this).parents('.quantity').find('.qty').val());
                if(number > 1){
                    $(this).parents('.quantity').find('.qty').val(number - 1);
                }
            });
        },
        customCarousel : function(){
            /*----------shop carousel-------------*/
            $(document).ready(function(){
                var selector = $('.woocommerce .related.products ul.products');
                if (selector.length){
                    if ($.fn.owlCarousel) {
                        selector.addClass('owl-carousel');
                        selector.owlCarousel({
                            margin:30,
                            responsiveClass:true,
                            dots:false,
                            loop: false,
                            mouseDrag : true,
                            nav:true,
                            navText : ['<i class="zmdi zmdi-chevron-left"></i></i>','<i class="zmdi zmdi-chevron-right"></i>'],
                            responsive:{
                                0:{
                                    items:1
                                },
                                576:{
                                    items:2
                                },
                                768:{
                                    items:3
                                }
                            }
                        })
                    }
                }
            });
        },
        bmiCalculate : function(){
            /*---------BMI calculate-------------*/
            $(document).on('click','.calc',function(e){
                var formValidate = $(this).closest('form')[0];
                if(formValidate.checkValidity()){
                    e.preventDefault();
                    var thisForm =  $(this).parent('form');
                    var weight = thisForm.find('.weight').val();
                    var height = thisForm.find('.height').val();
                    var result = (parseInt(weight) / Math.pow(parseInt(height) / 100, 2)).toFixed(2);
                    thisForm.parent().find('.bmi-result').html(result);

                    var result_wrap = thisForm.parent().find('.result');
                    var data_chart = result_wrap.data('chart');
                    var data_array = data_chart.split(',');
                    var bmi_status = '';
                    if (result < 18.5)
                    {
                        bmi_status = data_array[0];
                    }
                    else if (result >= 18.5 && result <= 24.99)
                    {
                        bmi_status = data_array[1];
                    }
                    else if (result >= 25 && result <= 29.99)
                    {
                        bmi_status = data_array[2];
                    }
                    else
                    {
                        bmi_status = data_array[3];
                    }
                    thisForm.parent().find('.bmi-status').html(bmi_status);

                    thisForm.parent().find('.result').show();
                }
            });

            $(document).on('click','.calc2',function(e){
                var formValidate = $(this).closest('form')[0];
                if(formValidate.checkValidity()){
                    e.preventDefault();
                    var thisForm =  $(this).parent('form');
                    var weight = thisForm.find('.weight').val();
                    var ft = thisForm.find('.ft').val();
                    var inc = thisForm.find('.inc').val();
                    var result = (703 * parseInt(weight) / Math.pow((parseInt(ft)*12) + parseInt(inc), 2)).toFixed(2);
                    thisForm.parent().find('.bmi-result').html(result);

                    var result_wrap = thisForm.parent().find('.result');
                    var data_chart = result_wrap.data('chart');
                    var data_array = data_chart.split(',');
                    var bmi_status = '';
                    if (result < 18.5)
                    {
                        bmi_status = data_array[0];
                    }
                    else if (result >= 18.5 && result <= 24.99)
                    {
                        bmi_status = data_array[1];
                    }
                    else if (result >= 25 && result <= 29.99)
                    {
                        bmi_status = data_array[2];
                    }
                    else
                    {
                        bmi_status = data_array[3];
                    }
                    thisForm.parent().find('.bmi-status').html(bmi_status);

                    thisForm.parent().find('.result').show();
                }
            });
            $(document).on('click','.type-select.bmi-radio', function(e){
                e.preventDefault();
                if ( $(this).val() === 'us' ) {
                    $(this).parents('.bmi-form-wrap').find('.i-form').show();
                    $(this).parents('.bmi-form-wrap').find('.m-form').hide();
                } else if ( $(this).val() === 'int' ) {
                    $(this).parents('.bmi-form-wrap').find('.i-form').hide();
                    $(this).parents('.bmi-form-wrap').find('.m-form').show();
                }
                var attr = $(this).attr('checked');
                if (attr === 'checked') {
                    $(this).parents('.radio-types').find('.type-select').attr("checked", false);
                    $(this).attr('checked', true);
                }
            });
        },
        customProductSearchBtn : function(){
            var selector = $('form.woocommerce-product-search').find('button[type="submit"]');
            if (selector.length){
                selector.each(function (e) {
                    $(this).html('<i class="fa fa-search"></i>');
                });
            }
        }
    };
    theme.init();

})(jQuery);

