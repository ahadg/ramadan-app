package expo.modules.homewidgets

import android.appwidget.AppWidgetManager
import android.content.ComponentName
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/** The app hands over what the widgets show for the next days (src/widgets/plan.ts). */
class HomeWidgetsModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("HomeWidgets")

    Function("setPlan") { json: String ->
      val context = appContext.reactContext ?: throw Exceptions.ReactContextLost()
      WidgetPlan.save(context, json)
      WidgetPlan.refresh(context)
    }

    /** Asks the home screen to add a widget. False when this launcher can't. */
    Function("pin") { name: String ->
      val context = appContext.reactContext ?: throw Exceptions.ReactContextLost()
      val type = WIDGETS.first { it.simpleName == name }
      AppWidgetManager.getInstance(context).requestPinAppWidget(ComponentName(context, type), null, null)
    }
  }
}
